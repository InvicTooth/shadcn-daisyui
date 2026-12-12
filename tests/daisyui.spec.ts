import { type BrowserContext, expect, type Page, test } from "@playwright/test";
import { compile } from "@tailwindcss/node";
import profiles from "../src/data/profiles.json" with { type: "json" };

async function themedPage(
  page: Page,
  context: BrowserContext,
  html: string,
  style = "nova",
) {
  await page.goto("/");
  await page.locator("#style-select").selectOption(style);
  await page.locator("#get-code").click();
  await page.locator('[data-code="plain"]').click();
  const css = await page.locator("#export-code").inputValue();
  const compiler = await compile(
    '@import "tailwindcss";@plugin "daisyui"{themes:false;}',
    { base: process.cwd(), onDependency: () => {} },
  );
  const base = compiler.build(
    [...html.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(" ")),
  );
  const external = await context.newPage();
  await external.setContent(
    `<html data-theme="neutral"><style>${base}${css}</style><body>${html}</body></html>`,
  );
  return external;
}

test("native join, tab and iconless alert APIs survive theme adaptation", async ({
  page,
  context,
}) => {
  const html =
    '<div class="join" style="--join-r:18px"><button class="btn join-item">First</button><button class="btn join-item" disabled>Last</button></div><div class="join join-vertical" style="--join-r:18px"><button class="btn join-item">First</button><button class="btn join-item" disabled>Last</button></div><div class="tabs tabs-border"><a class="tab" aria-current="step">Current</a><a class="tab" aria-current="false">Other</a></div><div class="alert"><span>Saved</span><button class="btn btn-sm">Reset</button></div>';
  const external = await themedPage(page, context, html);
  try {
    for (const join of await external.locator(".join").all()) {
      await expect(join.locator(".btn").first()).toHaveCSS(
        "border-top-left-radius",
        "18px",
      );
      await expect(join.locator(".btn").last()).toHaveCSS(
        "border-bottom-right-radius",
        "18px",
      );
      await expect(join.locator(".btn").last()).toHaveCSS(
        "border-right-width",
        "1px",
      );
      await expect(join.locator(".btn").last()).toHaveCSS(
        "border-bottom-width",
        "1px",
      );
      await join.locator(".btn").first().focus();
      await expect(join.locator(".btn").first()).toHaveCSS("z-index", "2");
    }
    const current = external.locator('[aria-current="step"]');
    await expect(current).toHaveCSS("border-bottom-width", "2px");
    expect(
      await current.evaluate((el) => getComputedStyle(el).borderBottomColor),
    ).not.toBe("rgba(0, 0, 0, 0)");
    await expect(external.locator('[aria-current="false"]')).toHaveCSS(
      "border-bottom-width",
      "1px",
    );
    const columns = await external
      .locator(".alert")
      .evaluate((el) =>
        getComputedStyle(el)
          .gridTemplateColumns.split(/\s+/)
          .map(Number.parseFloat),
      );
    expect(columns[0]).toBeGreaterThan(columns[1]);
  } finally {
    await external.close();
  }
});

test("exported themes preserve reduced motion and forced-color control states", async ({
  page,
  context,
}) => {
  const html =
    '<button id="action" class="btn">Save</button><button class="btn" aria-disabled="true">Disabled</button><input class="input"/><input class="checkbox" type="checkbox" checked/><input class="radio" type="radio" checked/><input class="toggle" type="checkbox" checked/><div class="tabs"><button class="tab tab-active">Current</button></div><ul class="menu"><li><button>Account</button></li><li><button aria-disabled="true">Disabled</button></li></ul><label class="otp"><span></span><span></span><input maxlength="2"/></label><i id="gray" style="color:GrayText"></i><i id="highlight" style="color:Highlight"></i>';
  for (const style of Object.keys(profiles)) {
    const external = await themedPage(page, context, html, style);
    try {
      await external.emulateMedia({
        reducedMotion: "reduce",
        forcedColors: "none",
      });
      const durations = await external.locator("body").evaluate((root) => {
        return [
          ...root.querySelectorAll(
            ".btn,.input,.checkbox,.radio,.toggle,.tab,.otp>span",
          ),
        ].flatMap((el) =>
          [null, "::before", "::after"]
            .map((pseudo) => getComputedStyle(el, pseudo).transitionDuration)
            .flatMap((value) => value.split(",").map(Number.parseFloat)),
        );
      });
      expect(Math.max(...durations), `${style} reduced motion`).toBe(0);
      await external.emulateMedia({
        reducedMotion: "reduce",
        forcedColors: "active",
      });
      if (style === "nova")
        await external.screenshot({
          path: "test-results/daisy58-forced-colors.png",
        });
      const gray = await external
        .locator("#gray")
        .evaluate((el) => getComputedStyle(el).color);
      for (const selector of [".btn[aria-disabled]", ".menu [aria-disabled]"])
        await expect(
          external.locator(selector),
          `${style} ${selector}`,
        ).toHaveCSS("color", gray);
      for (const selector of [".checkbox", ".radio", ".toggle"]) {
        expect(
          await external
            .locator(selector)
            .evaluate((el) => getComputedStyle(el, "::before").backgroundColor),
        ).not.toBe(
          await external
            .locator(selector)
            .evaluate((el) => getComputedStyle(el).backgroundColor),
        );
      }
      for (const selector of [
        "#action",
        ".input",
        ".checkbox",
        ".radio",
        ".toggle",
        ".tab",
        ".menu button:not([aria-disabled])",
      ]) {
        await external.locator(selector).focus();
        await expect(
          external.locator(selector),
          `${style} ${selector}`,
        ).toHaveCSS("outline-style", "solid");
        expect(
          await external
            .locator(selector)
            .evaluate((el) => getComputedStyle(el).outlineWidth),
        ).not.toBe("0px");
      }
      await external.emulateMedia({
        reducedMotion: "no-preference",
        forcedColors: "none",
      });
      expect(
        await external
          .locator(".toggle")
          .evaluate((el) =>
            Math.max(
              ...getComputedStyle(el, "::before")
                .transitionDuration.split(",")
                .map(Number.parseFloat),
            ),
          ),
      ).toBeGreaterThan(0);
    } finally {
      await external.close();
    }
  }
});

test("mixed megamenu items and paged menus work at desktop and mobile widths", async ({
  page,
}) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.locator("#tab-components").click();
    const mega = page.locator('[data-component="megamenu"] .megamenu');
    const triggers = mega.locator(":scope > [popovertarget]");
    for (let i = 0; i < (await triggers.count()); i++) {
      const trigger = triggers.nth(i);
      await trigger.click();
      const id = await trigger.getAttribute("popovertarget");
      const popover = mega.locator(`[id="${id}"]`);
      await expect(popover).toBeVisible();
      const rect = await popover.boundingBox();
      expect(rect).not.toBeNull();
      if (rect) {
        expect(rect.x).toBeGreaterThanOrEqual(0);
        expect(rect.x + rect.width).toBeLessThanOrEqual(width);
      }
      await page.keyboard.press("Escape");
    }
    const items = await mega
      .locator(":scope > :is(a,button)")
      .evaluateAll((items) =>
        items.map((el) => ({
          height: el.getBoundingClientRect().height,
          font: getComputedStyle(el).fontSize,
        })),
      );
    expect(new Set(items.map((item) => item.height)).size).toBe(1);
    expect(new Set(items.map((item) => item.font)).size).toBe(1);
    const menu = page.locator('[data-component="navigation"] .menu-paged');
    const summary = menu.locator("summary");
    await summary.click();
    await expect(menu.locator("details")).toHaveAttribute("open", "");
    await expect(
      menu.getByRole("button", { name: "Paid", exact: true }),
    ).toBeVisible();
    await summary.click();
    await expect(menu.locator("details")).not.toHaveAttribute("open", "");
    await expect(
      menu.getByRole("button", { name: "Overview", exact: true }),
    ).toBeVisible();

    if (!(await page.locator("#config-panel").isVisible()))
      await page.locator("#settings-toggle").click();
    await page.locator("#rtl-option").check();
    await expect(mega).toHaveCSS("direction", "rtl");
    const item = triggers.last();
    await item.hover();
    const indicator = mega.locator(".megamenu-active");
    await expect
      .poll(async () => {
        const [highlight, target] = await Promise.all([
          indicator.boundingBox(),
          item.boundingBox(),
        ]);
        if (!highlight || !target) return Infinity;
        return Math.max(
          Math.abs(highlight.x - target.x),
          Math.abs(highlight.width - target.width),
        );
      })
      .toBeLessThan(1);

    await page.locator("#get-code").click();
    await expect(page.locator("#export-code")).toHaveValue(
      /<html data-theme="[^"]+" dir="rtl">/,
    );
    await page.locator('[data-code="guide"]').click();
    await expect(page.locator("#guide-content pre").nth(1)).toContainText(
      'dir="rtl"',
    );
  }
});

test("input groups ignore nested popover states and Sera sizes radio labels", async ({
  page,
  context,
}) => {
  const external = await themedPage(
    page,
    context,
    `
    <div class="input" id="group">
      <input id="field">
      <div popover><input aria-invalid="true"><input disabled></div>
    </div>
    <input type="radio" class="radio" id="choice"><label for="choice" class="label">Option</label>
    <label class="label"><input type="radio" class="radio">Other</label>
  `,
    "sera",
  );
  try {
    const group = external.locator("#group");
    const border = () =>
      group.evaluate((el) => getComputedStyle(el).borderBottomColor);
    const idle = await border();
    await expect(group).toHaveCSS("opacity", "1");
    await external.locator("#field").focus();
    expect(await border()).not.toBe(idle);
    await external
      .locator("[popover]")
      .evaluate((el) => (el as HTMLElement).showPopover());
    await external.locator("[popover] input").first().focus();
    expect(await border()).toBe(idle);
    await external
      .locator("#field")
      .evaluate((el) => el.setAttribute("aria-invalid", "true"));
    expect(await border()).not.toBe(idle);
    for (const label of await external.locator(".label").all())
      await expect(label).toHaveCSS("font-size", "14px");
  } finally {
    await external.close();
  }
});

test("avatar status dots and radial progress keep their colors in print", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("#tab-components").click();
  await page.emulateMedia({ media: "print" });
  const gallery = page.locator("#panel-components");
  for (const status of ["online", "offline"]) {
    const dot = gallery.locator(`.avatar-${status}`);
    await expect(dot).toBeVisible();
    const paint = await dot.evaluate((avatar) => {
      const dotStyle = getComputedStyle(avatar, "::before");
      return [dotStyle.content, dotStyle.printColorAdjust];
    });
    expect(paint).toEqual(['""', "exact"]);
  }
  await expect(gallery.locator(".radial-progress")).toHaveCSS(
    "print-color-adjust",
    "exact",
  );
});
