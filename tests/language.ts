import type { Locator, Page } from "@playwright/test";

export async function chooseLanguage(
  page: Page,
  locale: "en-US" | "ko-KR",
  owner?: Locator,
) {
  const scope = owner ?? page.locator(".top-actions");
  await scope.locator(".language-selector > button").click();
  await scope.locator(`.language-menu [data-locale="${locale}"]`).click();
}
