import { expect, test } from "@playwright/test";
import profiles from "../src/data/profiles.json" with { type: "json" };
import { chooseLanguage } from "./language";

test("gallery fits all styles, modes and languages at desktop, tablet and mobile widths", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("#tab-components").click();
  const failures: string[] = [];
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 900 });
    if (width <= 800 && !(await page.locator("#config-panel").isVisible()))
      await page.locator("#settings-toggle").click();
    for (const locale of ["en-US", "ko-KR"] as const) {
      await chooseLanguage(page, locale);
      for (const style of Object.keys(profiles)) {
        await page.locator("#style-select").selectOption(style);
        for (const mode of ["light", "dark"]) {
          await page.locator(`#mode-${mode}`).click();
          const overflow = await page
            .locator("#panel-components")
            .evaluate((panel) => {
              const escaped = [
                ...panel.querySelectorAll<HTMLElement>(".demo-section"),
              ].flatMap((section) => {
                const box = section.getBoundingClientRect();
                return [
                  ...section.querySelectorAll<HTMLElement>(".demo-content > *"),
                ]
                  .filter((child) => {
                    const r = child.getBoundingClientRect();
                    return (
                      r.width &&
                      r.height &&
                      getComputedStyle(child).visibility === "visible" &&
                      !child.matches("dialog,.toast,[popover]") &&
                      (r.left < box.left - 1 || r.right > box.right + 1)
                    );
                  })
                  .map(() => section.dataset.component);
              });
              if (document.documentElement.scrollWidth > innerWidth)
                escaped.push("document");
              return escaped;
            });
          if (overflow.length)
            failures.push(
              `${width} ${locale} ${style} ${mode}: ${overflow.join(", ")}`,
            );
        }
      }
    }
  }
  expect(failures).toEqual([]);
});

test("interactive gallery states remain usable with motion and keyboard input", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.locator("#tab-components").click();
  const panel = page.locator("#panel-components");
  const mixed = panel.locator("[data-indeterminate]");
  expect(
    await mixed.evaluate((el) => (el as HTMLInputElement).indeterminate),
  ).toBe(true);
  await mixed.click();
  expect(
    await mixed.evaluate((el) => (el as HTMLInputElement).indeterminate),
  ).toBe(false);
  await expect(mixed).toBeChecked();
  await panel.locator('[data-component="slider"] .range').focus();
  await page.keyboard.press("ArrowRight");
  await expect(panel.locator('[data-component="slider"] .range')).toHaveValue(
    "66",
  );
  await panel
    .locator('[data-component="filter"] input[type=radio]')
    .last()
    .check();
  await panel.locator('[data-component="filter"] input[type=reset]').click();
  await expect(
    panel.locator('[data-component="filter"] input[type=radio]:checked'),
  ).toHaveCount(0);
  await panel.locator('[data-component="rating"] input').nth(1).check();
  await expect(
    panel.locator('[data-component="rating"] input').nth(1),
  ).toBeChecked();
  const fab = panel.locator('[data-component="fab"]');
  await fab.locator("[tabindex]").focus();
  await expect(fab.locator("button").first()).toBeVisible();
  await fab.locator("button").first().click();
  const tooltip = panel.locator('[data-component="tooltip"] .tooltip');
  await tooltip.locator("button").focus();
  await page.keyboard.press("Tab");
  const dropdown = panel.locator('[data-component="tooltip"] .dropdown');
  await expect(dropdown.locator(".dropdown-content")).toBeVisible();
  await dropdown.locator(".dropdown-content button").first().click();
  await tooltip.locator("button").hover();
  await expect
    .poll(() =>
      tooltip.evaluate((el) => getComputedStyle(el, "::before").opacity),
    )
    .toBe("1");
  await panel.locator("[data-preview-toast]").click();
  const toast = panel.locator("[data-demo-toast]");
  await expect(toast).toBeVisible();
  expect(
    await toast.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return (
        r.left >= 0 &&
        r.right <= innerWidth &&
        r.top >= 0 &&
        r.bottom <= innerHeight
      );
    }),
  ).toBe(true);
  const diff = panel.locator(".diff");
  const reveal = () =>
    diff.evaluate((el) => {
      const first = el.querySelector(".diff-item-1");
      if (!first) throw new Error("Missing Diff layer");
      return (
        first.getBoundingClientRect().width / el.getBoundingClientRect().width
      );
    });
  await diff.locator(".diff-item-1").focus();
  await page.keyboard.press("Shift+Tab");
  await expect(diff).toBeFocused();
  await expect.poll(reveal).toBeGreaterThan(0.8);
  await page.keyboard.press("Tab");
  await expect(diff.locator(".diff-item-1")).toBeFocused();
  await expect.poll(reveal).toBeLessThan(0.2);
  const gallery = panel.locator(".hover-gallery");
  const box = await gallery.boundingBox();
  if (!box) throw new Error("Missing hover gallery");
  await gallery.hover({ position: { x: box.width * 0.25, y: box.height / 2 } });
  await expect(gallery.locator(":scope > :nth-child(2)")).toHaveCSS(
    "opacity",
    "1",
  );
  await gallery.hover({ position: { x: box.width * 0.75, y: box.height / 2 } });
  await expect(gallery.locator(":scope > :nth-child(3)")).toHaveCSS(
    "opacity",
    "1",
  );
});
