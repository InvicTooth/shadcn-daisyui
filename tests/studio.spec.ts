import { expect, test } from "@playwright/test";
import { compile } from "@tailwindcss/node";
import profiles from "../src/data/profiles.json" with { type: "json" };

test("all style sizes and exported CSS match the live preview in both modes", async ({
  page,
  context,
}) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.locator("#tab-components").click();
  for (const [style, profile] of Object.entries(profiles)) {
    await page.getByLabel("Style", { exact: true }).selectOption(style);
    for (const mode of ["light", "dark"]) {
      await page
        .getByRole("button", {
          name: mode === "light" ? "Light mode" : "Dark mode",
          exact: true,
        })
        .click();
      const heights = await page
        .locator("#sample-xs,#sample-sm,#sample-md,#sample-lg")
        .evaluateAll((elements) =>
          elements.map((el) => el.getBoundingClientRect().height),
        );
      expect(heights).toEqual(
        Object.values(profile.buttonHeights).map(
          (h) => Number.parseFloat(h) * 16,
        ),
      );
      await page.getByRole("button", { name: "Get Code", exact: true }).click();
      const exported = await page.locator("#export-code").inputValue();
      const compiler = await compile(
        '@import "tailwindcss";\n@plugin "daisyui" {themes:false;}\n' +
          exported,
        { base: process.cwd(), onDependency: () => {} },
      );
      const css = compiler.build(["btn", "btn-primary", "btn-sm", "input"]);
      const external = await context.newPage();
      await external.setContent(
        `<style>${css}</style><div style="font-family: monospace" data-theme="neutral${mode === "dark" ? "-dark" : ""}"><button id="external" class="btn btn-primary btn-sm">Save</button><input class="input"/><article class="card"><h2 class="card-title">Title</h2></article></div>`,
      );
      const metrics = (el: Element) => {
        const s = getComputedStyle(el);
        return [
          s.height,
          s.paddingLeft,
          s.borderRadius,
          s.backgroundColor,
          s.color,
        ];
      };
      expect(await external.locator("#external").evaluate(metrics)).toEqual(
        await page.locator("#sample-sm").evaluate(metrics),
      );
      expect(
        await external
          .locator("#external,.input,.card-title")
          .evaluateAll((elements) =>
            elements.map((element) => getComputedStyle(element).fontFamily),
          ),
      ).toEqual(["monospace", "monospace", "monospace"]);
      await external.close();
      await page.getByRole("button", { name: "Close code dialog" }).click();
    }
  }
  expect(errors).toEqual([]);
});

test("import, persistence, locked shuffle, and CSS downloads work", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Style", { exact: true }).selectOption("vega");
  await page.getByRole("button", { name: "Lock style", exact: true }).click();
  await page.getByRole("button", { name: "Shuffle", exact: true }).click();
  await expect(page.getByLabel("Style", { exact: true })).toHaveValue("vega");
  await page.reload();
  await expect(page.getByLabel("Style", { exact: true })).toHaveValue("vega");
  await page.getByRole("button", { name: "Import CSS", exact: true }).click();
  await page
    .locator("#import-css")
    .fill(
      ":root {--background:#ffffff;--foreground:#111111;--primary:#123456;--radius:12px;} .dark {--background:#111111;--foreground:#ffffff;--primary:#abcdef;}",
    );
  await page.locator("#apply-import").click();
  await expect(page.locator("#import-status")).toBeVisible();
  await page.getByRole("button", { name: "Get Code", exact: true }).click();
  await expect(page.locator("#export-code")).toHaveValue(/--sc-radius: 12px/);
  await page.getByRole("tab", { name: "Plain CSS", exact: true }).click();
  const plain = await page.locator("#export-code").inputValue();
  expect(plain).toContain('[data-theme="custom-dark"]');
  expect(plain).not.toContain("@plugin");
  const download = page.waitForEvent("download");
  await page.locator("#download-css").click();
  expect((await download).suggestedFilename()).toBe("custom.css");
});

test("mobile settings, keyboard focus, and document selection remain available", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("#config-panel")).toBeHidden();
  await page.locator("#settings-toggle").click();
  await expect(page.locator("#config-panel")).toBeVisible();
  await page.getByLabel("Export Name", { exact: true }).fill("my-theme");
  await page.getByLabel("Export Name", { exact: true }).press("Tab");
  await expect(page.locator("#rtl-option")).toBeFocused();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Get Code", exact: true }).click();
  await page.locator("#export-code").focus();
  await page.locator("#export-code").press("ControlOrMeta+A");
  expect(
    await page
      .locator("#export-code")
      .evaluate(
        (el: HTMLTextAreaElement) => el.selectionEnd - el.selectionStart,
      ),
  ).toBeGreaterThan(100);
  await page.screenshot({ path: "test-results/mobile.png", fullPage: true });
});

test("no external requests are needed for the app", async ({ page }) => {
  const external: string[] = [];
  page.on("request", (r) => {
    if (
      !r.url().startsWith("http://127.0.0.1:4173") &&
      !r.url().startsWith("data:")
    )
      external.push(r.url());
  });
  await page.goto("/");
  await expect(
    page.locator("#font-select,#heading-select,#export-fonts"),
  ).toHaveCount(0);
  await page.screenshot({ path: "test-results/desktop.png", fullPage: true });
  expect(external).toEqual([]);
});
