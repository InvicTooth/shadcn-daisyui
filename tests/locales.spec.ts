import { expect, test } from "@playwright/test";
import { chooseLanguage } from "./language";

test("browser preferences select Korean and a saved English preference takes priority", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "languages", {
      value: ["fr-FR", "ko"],
      configurable: true,
    }),
  );
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "ko-KR");
  await expect(page.locator("#get-code")).toHaveText("코드 가져오기");
  await expect(page.locator("#style-select")).toHaveAccessibleName("스타일");
  await expect(page.locator("#panel-cards")).toContainText("납입 내역");
  const globe = page.locator("#language-toggle");
  await expect(globe.locator("use")).toHaveAttribute("href", "#i-globe");
  await globe.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#language-menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#language-menu")).not.toBeVisible();
  await expect(globe).toBeFocused();
  await chooseLanguage(page, "en-US");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en-US");
  await expect(page.locator("#get-code")).toHaveText("Get Code");
});

test("language changes preserve the theme, preview input, locks, native controls and undo history", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.locator("#style-select").selectOption("vega");
  await page.locator('[data-lock="style"]').click();
  await page.locator("#theme-select").selectOption("blue");
  await page.locator("#theme-name").fill("bilingual");
  await page.locator("#demo-email").fill("typed@example.com");
  await page.locator("#demo-currency").selectOption("KRW — Korean Won");
  await chooseLanguage(page, "ko-KR");
  await expect(page.locator("#style-select")).toHaveValue("vega");
  await expect(page.locator("#theme-select")).toHaveValue("blue");
  await expect(page.locator("#theme-name")).toHaveValue("bilingual");
  await expect(page.locator("#demo-email")).toHaveValue("typed@example.com");
  await expect(page.locator("#demo-currency")).toHaveValue("KRW — Korean Won");
  await expect(page.locator('[data-lock="style"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.locator("#tab-components").click();
  await expect(page.locator("#preview-layout")).toBeHidden();
  await page.locator("#panel-components [data-open-modal]").click();
  const dialog = page.locator("#panel-components dialog[open]");
  await dialog.locator("input").fill("변경한 이름");
  await page.keyboard.press("Escape");
  await page.locator("#get-code").click();
  const code = page.locator("#code-dialog");
  const css = await page.locator("#export-code").inputValue();
  await chooseLanguage(page, "en-US", code);
  await expect(page.locator("#export-code")).toHaveValue(css);
  await code.getByRole("tab", { name: "Components", exact: true }).click();
  await page.locator("#component-select-export").selectOption("modal");
  await chooseLanguage(page, "ko-KR", code);
  await expect(page.locator("#component-select-export")).toHaveValue("modal");
  await expect(page.locator("#export-code")).toHaveValue(/프로필 수정/);
  await expect(page.locator("#export-code")).not.toHaveValue(/data-i18n/);
  await code.getByRole("tab", { name: "사용법", exact: true }).click();
  await expect(page.locator("#guide-content")).toContainText(
    "기존 Tailwind + daisyUI 프로젝트",
  );
  await chooseLanguage(page, "en-US", code);
  await expect(page.locator("#guide-content")).toContainText(
    "Existing Tailwind + daisyUI project",
  );
  await code.locator('[data-close="code-dialog"]').click();
  await page.locator("#panel-components [data-open-modal]").click();
  await expect(
    page.locator("#panel-components dialog[open] input"),
  ).toHaveValue("변경한 이름");
  await page.keyboard.press("Escape");
  await page.locator("#undo").click();
  await expect(page.locator("#theme-name")).toHaveValue("");
  await expect(page.locator("#theme-select")).toHaveValue("blue");
  expect(errors).toEqual([]);
});

test("open errors and notices translate without losing input", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("#import-open").click();
  await page
    .locator("#import-css")
    .fill(":root {--background:#fff;} .dark {--background:#000;}");
  await page.locator("#apply-import").click();
  await expect(page.locator("#import-error")).toHaveText(/:root must include/);
  await chooseLanguage(page, "ko-KR", page.locator("#import-dialog"));
  await expect(page.locator("#import-error")).toHaveText(/:root 안에/);
  await expect(page.locator("#import-css")).toHaveValue(
    ":root {--background:#fff;} .dark {--background:#000;}",
  );
  await expect(page.locator("#import-dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator('[data-demo="notice.previewSaved"]').click();
  await expect(page.locator("#toast")).toHaveText(
    "프리뷰 설정을 저장했습니다.",
  );
  await chooseLanguage(page, "en-US");
  await expect(page.locator("#toast")).toHaveText("Preview preferences saved.");
  await page.keyboard.press("ControlOrMeta+K");
  await page.locator("#navigate-search").fill("Cards");
  await expect(page.locator("#navigate-actions button:visible")).toHaveText([
    "Cards",
  ]);
  await chooseLanguage(page, "ko-KR", page.locator("#navigate-dialog"));
  await expect(page.locator("#navigate-search")).toHaveValue("Cards");
  await expect(page.locator("#navigate-actions button:visible")).toHaveCount(0);
  await page.locator("#navigate-search").fill("카드");
  await expect(page.locator("#navigate-actions button:visible")).toHaveText([
    "카드",
  ]);
});

test("mobile Korean previews and storage-disabled language selection work", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new Error("blocked");
    };
    Storage.prototype.setItem = () => {
      throw new Error("blocked");
    };
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await chooseLanguage(page, "ko-KR");
  await page.locator("#tab-components").click();
  await expect(page.locator("#panel-components")).toContainText("인증 코드");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({ path: "test-results/i18n-ko-mobile.png" });
  await page.locator("#get-code").click();
  await chooseLanguage(page, "en-US", page.locator("#code-dialog"));
  await expect(page.locator("#code-title")).toHaveText("Make it yours.");
  expect(
    await page
      .locator("#code-dialog")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
});
