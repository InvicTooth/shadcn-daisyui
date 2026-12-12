import { expect, test } from "@playwright/test";
import { compile } from "@tailwindcss/node";
import { gzipSync, strToU8 } from "fflate";

const encode = (value: object) =>
  "dc1." +
  Buffer.from(gzipSync(strToU8(JSON.stringify(value)))).toString("base64url");

test("presets retain applicable settings and ignore unsupported options", async ({
  page,
}) => {
  await page.goto(
    "/#preset=" +
      encode({
        style: "maia",
        theme: "blue",
        rtl: true,
        pointer: true,
        iconLibrary: "phosphor",
        chartColor: "red",
        font: "inter",
        locks: ["style", "font", "iconLibrary", "chartColor"],
      }),
  );
  await expect(page.locator("#style-select")).toHaveValue("maia");
  await expect(page.locator("#theme-select")).toHaveValue("blue");
  await expect(page.locator("#preview-frame")).toHaveCSS("direction", "rtl");
  await expect(
    page.locator(
      "#font-select,#icon-select,#chart-select,#framework-select,#manager-select",
    ),
  ).toHaveCount(0);
  await page.locator("#theme-select").selectOption("green");
  await page.locator("#undo").click();
  await expect(page.locator("#theme-select")).toHaveValue("blue");
  await page.locator("#redo").click();
  await expect(page.locator("#theme-select")).toHaveValue("green");
  await page.reload();
  await expect(page.locator("#theme-select")).toHaveValue("green");
  await page.locator("#shuffle").click();
  await expect(page.locator("#style-select")).toHaveValue("maia");
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("daisy-create-v1") || "{}"),
  );
  expect(saved).not.toHaveProperty("iconLibrary");
  expect(saved).not.toHaveProperty("chartColor");
  expect(saved.locks).toEqual(["style"]);
  await page.locator("#open-preset").click();
  await page.locator("#preset-input").fill("b0");
  await page.locator("#apply-preset").click();
  await expect(page.locator("#style-select")).toHaveValue("nova");
  await page.reload();
  await expect(page.locator("#style-select")).toHaveValue("nova");
  await page.locator("#reset").click();
  await expect(page.locator("#style-select")).toHaveValue("rhea");
  await page.locator("#radius-select").selectOption("large");
  await page.locator("#style-select").selectOption("lyra");
  await expect(page.locator("#radius-select")).toBeDisabled();
  await expect(page.locator("#radius-select")).toHaveValue("none");
  await page.locator("#style-select").selectOption("rhea");
  await expect(page.locator("#radius-select")).toHaveValue("large");
});

test("preview uses daisyUI modal, drawer, input, OTP and radio controls", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.locator("#tab-components").click();
  const panel = page.locator("#panel-components");
  await expect(page.locator("#navigate")).toHaveCount(0);
  const widths = await panel
    .locator(
      '[data-component="aura"], [data-component="theme-controller"], [data-component="rating"]',
    )
    .evaluateAll((elements) =>
      elements.map((e) => e.getBoundingClientRect().width),
    );
  expect(widths.every((width) => width < 220)).toBe(true);
  await panel
    .getByRole("button", { name: "Edit profile", exact: true })
    .click();
  await expect(panel.locator("dialog[open]")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    panel.getByRole("button", { name: "Edit profile", exact: true }),
  ).toBeFocused();
  await panel.getByRole("button", { name: "Open drawer", exact: true }).click();
  await expect(panel.locator(".drawer-toggle")).toBeChecked();
  await expect(panel.locator(".drawer-side")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel.locator(".drawer-toggle")).not.toBeChecked();
  await panel.locator(".otp input").fill("123456");
  await expect(panel.locator(".otp input")).toHaveValue("123456");
  await panel.getByLabel("Payment date", { exact: true }).fill("2026-12-15");
  await expect(panel.getByLabel("Payment date", { exact: true })).toHaveValue(
    "2026-12-15",
  );
  await panel.getByRole("radio", { name: "Dining", exact: true }).check();
  await expect(
    panel.getByRole("radio", { name: "Dining", exact: true }),
  ).toBeChecked();
  await panel.locator('[data-component="accordion"] summary').first().click();
  await expect(
    panel.locator('[data-component="accordion"] details').first(),
  ).not.toHaveAttribute("open", "");
  expect(errors).toEqual([]);
  await page.screenshot({
    path: "test-results/daisy-components.png",
    fullPage: true,
  });
});

test("drawer covers the sticky header and closes from its top overlay", async ({
  page,
}) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.locator("#tab-components").click();
    const drawer = page.locator('[data-component="drawer"]');
    const trigger = drawer.getByRole("button", {
      name: "Open drawer",
      exact: true,
    });
    await trigger.click();
    const topIsCovered = () =>
      page.evaluate(() =>
        [24, innerWidth - 24].every((x) =>
          document.elementFromPoint(x, 30)?.closest(".drawer-side"),
        ),
      );
    await expect.poll(topIsCovered).toBe(true);
    await drawer.locator(".drawer-overlay").click({
      position: { x: width - 24, y: 30 },
    });
    await expect(drawer.locator(".drawer-toggle")).not.toBeChecked();
    await trigger.click();
    await expect.poll(topIsCovered).toBe(true);
    await page.keyboard.press("Escape");
    await expect(drawer.locator(".drawer-toggle")).not.toBeChecked();
    await expect(trigger).toBeFocused();
  }
});

test("menu options, native HTML and theme CSS exports keep the narrowed scope", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("#tab-components").click();
  for (const menu of [
    "default",
    "inverted",
    "default-translucent",
    "inverted-translucent",
  ]) {
    await page.locator("#menu-select").selectOption(menu);
    await expect(page.locator(".menu-sample .menu")).toHaveCSS(
      "backdrop-filter",
      menu.endsWith("translucent") ? "blur(16px)" : "none",
    );
  }
  await page.locator("#get-code").click();
  await expect(
    page.locator(
      '[data-code="new"],[data-code="existing"],[data-code="icons"]',
    ),
  ).toHaveCount(0);
  await page.getByRole("tab", { name: "Plain CSS", exact: true }).click();
  const css = await page.locator("#export-code").inputValue();
  expect(css).toContain(".otp > span");
  expect(css).toContain(".drawer-side");
  expect(css).not.toMatch(
    /\.combobox|\.command-item|\.input-otp|\.sheet-panel|\.context-menu|\.calendar-grid/,
  );
  await page
    .locator("#code-dialog")
    .getByRole("tab", { name: "Components", exact: true })
    .click();
  await page.locator("#component-select-export").selectOption("input-group");
  await expect(page.locator("#export-code")).toHaveValue(/class="otp otp-sm"/);
  await expect(page.locator("#export-code")).not.toHaveValue(
    /input-otp|__ID__/,
  );
  for (const id of ["buttons", "menu-sample", "feedback-sample"]) {
    await page.locator("#component-select-export").selectOption(id);
    const snippet = await page.locator("#export-code").inputValue();
    expect(snippet).not.toMatch(/<use\b|data-i18n|class="sample-row"/);
    const icons = await page.evaluate((html) => {
      const doc = new DOMParser().parseFromString(html, "text/html");
      return [...doc.querySelectorAll("svg")].map((svg) =>
        Boolean(
          svg.getAttribute("viewBox") && svg.querySelector("path,circle,rect"),
        ),
      );
    }, snippet);
    expect(icons.length).toBeGreaterThan(0);
    expect(icons.every(Boolean)).toBe(true);
  }
  await page
    .locator("#component-select-export")
    .selectOption("theme-controller");
  await expect(page.locator("#export-code")).toHaveValue(
    /value="neutral-dark"/,
  );
});

test("extra daisyUI geometry matches exported CSS in all profiles and modes", async ({
  page,
  context,
}) => {
  test.setTimeout(120000);
  await page.goto("/");
  await page.locator("#tab-components").click();
  const compiler = await compile(
    '@import "tailwindcss";@plugin "daisyui" {themes:false;}',
    { base: process.cwd(), onDependency: () => {} },
  );
  const base = compiler.build([
    "btn",
    "card",
    "input",
    "table",
    "collapse",
    "collapse-title",
    "collapse-content",
    "avatar",
    "avatar-placeholder",
    "otp",
    "otp-sm",
  ]);
  for (const style of [
    "nova",
    "vega",
    "maia",
    "lyra",
    "mira",
    "luma",
    "rhea",
    "sera",
  ]) {
    await page.locator("#style-select").selectOption(style);
    for (const mode of ["light", "dark"]) {
      await page.locator(`#mode-${mode}`).click();
      await page.locator("#get-code").click();
      await page.getByRole("tab", { name: "Plain CSS", exact: true }).click();
      const css = await page.locator("#export-code").inputValue();
      await page.getByRole("button", { name: "Close code dialog" }).click();
      const html = await page.locator("#panel-components").innerHTML();
      const external = await context.newPage();
      await external.setContent(
        `<style>${base}\n${css}</style><div data-theme="neutral${mode === "dark" ? "-dark" : ""}">${html}</div>`,
      );
      const metrics = (el: Element) => {
        const s = getComputedStyle(el);
        return [
          s.borderRadius,
          s.paddingBlockStart,
          s.paddingInlineStart,
          s.fontSize,
          s.backgroundColor,
          s.color,
        ];
      };
      for (const selector of [
        '[data-component="table"] th',
        '[data-component="accordion"] .collapse-title',
        '[data-component="avatar"] .avatar > div',
        '[data-component="input-group"] .otp > span',
      ])
        expect(
          await external.locator(selector).first().evaluate(metrics),
          `${style} ${mode} ${selector}`,
        ).toEqual(
          await page
            .locator(`#panel-components ${selector}`)
            .first()
            .evaluate(metrics),
        );
      await external.close();
    }
  }
});

test("sharing and mobile views preserve the applicable theme", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.locator("#theme-select").selectOption("blue");
  await page.locator("#share-preset").click();
  const shared = await page.evaluate(() => navigator.clipboard.readText());
  const receiver = await context.newPage();
  await receiver.goto(shared);
  await expect(receiver.locator("#theme-select")).toHaveValue("blue");
  await receiver.close();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator("#tab-components").click();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.locator("#panel-components .otp").scrollIntoViewIfNeeded();
  await page.screenshot({ path: "test-results/daisy-mobile.png" });
});

test("Codespaces switches cloud, local and clone protocols without duplicate underlines", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator('[data-preview="02"]').click();
  const card = page.locator('[data-composition="codespaces-card"]');
  await expect(card.locator('[data-codespaces-panel="cloud"]')).toBeVisible();
  await expect(card.locator('[data-codespaces-panel="local"]')).toBeHidden();
  for (const style of [
    "nova",
    "vega",
    "maia",
    "lyra",
    "mira",
    "luma",
    "rhea",
    "sera",
  ]) {
    await page.locator("#style-select").selectOption(style);
    await card.getByRole("radio", { name: "Local", exact: true }).check();
    await expect(card.locator('[data-codespaces-panel="cloud"]')).toBeHidden();
    for (const [name, value] of [
      ["HTTPS", "https://github.com/shadcn-ui/ui.git"],
      ["SSH", "git@github.com:shadcn-ui/ui.git"],
      ["GitHub CLI", "gh repo clone shadcn-ui/ui"],
    ]) {
      const tab = card.getByRole("radio", { name, exact: true });
      await tab.check();
      await expect(card.locator("input[readonly]:visible")).toHaveValue(value);
      await expect(tab).toHaveCSS("border-bottom-width", "2px");
      expect(
        await tab.evaluate(
          (element) => getComputedStyle(element, "::before").content,
        ),
      ).toBe("none");
    }
    await card.getByRole("radio", { name: "Codespaces", exact: true }).check();
    await expect(card.locator('[data-codespaces-panel="cloud"]')).toBeVisible();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await card.getByRole("radio", { name: "Local", exact: true }).check();
  await card.getByRole("radio", { name: "SSH", exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    card.getByRole("radio", { name: "GitHub CLI", exact: true }),
  ).toBeChecked();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("Countdown, OTP and Stack retain their rendered geometry during interaction", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("#tab-components").click();
  const countdown = page
    .locator('[data-component="countdown"] .countdown > span')
    .nth(1);
  const width = (await countdown.boundingBox())?.width ?? 0;
  for (const value of [0, 9, 10, 59]) {
    await countdown.evaluate(
      (element, value) =>
        (element as HTMLElement).style.setProperty("--value", String(value)),
      value,
    );
    expect((await countdown.boundingBox())?.width).toBeCloseTo(width, 1);
  }
  const otp = page.locator('[data-component="input-group"] .otp');
  await expect(otp).toHaveCSS("cursor", "text");
  for (const style of [
    "nova",
    "vega",
    "maia",
    "lyra",
    "mira",
    "luma",
    "rhea",
    "sera",
  ]) {
    await page.locator("#style-select").selectOption(style);
    await otp.locator("input").fill("");
    await otp.click();
    await page.keyboard.type("123456");
    await expect(otp.locator("input")).toHaveValue("123456");
    const trailingGap = await otp.evaluate((element) => {
      const last = element.querySelector("span:last-of-type");
      if (!last) throw new Error("Missing last OTP cell");
      return Math.abs(
        element.getBoundingClientRect().right -
          last.getBoundingClientRect().right,
      );
    });
    expect(
      trailingGap,
      `${style} OTP width must exclude the trailing gap`,
    ).toBeLessThan(0.5);
    const offsets = await otp.evaluate((element) => {
      const input = element.querySelector("input");
      if (!input) throw new Error("Missing OTP input");
      const s = getComputedStyle(input),
        rect = input.getBoundingClientRect();
      const context = document.createElement("canvas").getContext("2d");
      if (!context) throw new Error("Missing text measurement context");
      context.font = s.font;
      const charWidth = context.measureText("0").width;
      const stride = charWidth + Number.parseFloat(s.letterSpacing);
      return [...element.querySelectorAll("span")].map((slot, i) => {
        const box = slot.getBoundingClientRect();
        const digitCenter =
          rect.left +
          Number.parseFloat(s.paddingInlineStart) +
          Number.parseFloat(s.textIndent) +
          stride * i +
          charWidth / 2 -
          input.scrollLeft;
        return Math.max(
          Math.abs(digitCenter - (box.left + box.width / 2)),
          Math.abs(rect.top + rect.height / 2 - (box.top + box.height / 2)),
        );
      });
    });
    expect(
      Math.max(...offsets),
      `${style} OTP digits must stay inside their cells`,
    ).toBeLessThan(1.5);
    await otp.locator("input").press("Backspace");
    await expect(otp.locator("input")).toHaveValue("12345");
    const overlap = await page
      .locator('[data-component="stack"] .stack')
      .evaluate((element) => {
        const [a, b] = [...element.children].map((child) =>
          child.getBoundingClientRect(),
        );
        return (
          (Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)) /
          Math.min(a.height, b.height)
        );
      });
    expect(overlap, `${style} Stack layers must overlap`).toBeGreaterThan(0.9);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator("#mode-dark").click();
  await otp.locator("input").press("ControlOrMeta+A");
  await page.keyboard.type("654321");
  await expect(otp.locator("input")).toHaveValue("654321");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
