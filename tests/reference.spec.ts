import { readFile, writeFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { compile } from "@tailwindcss/node";
import compositionExclusions from "../src/data/composition-exclusions.json" with {
  type: "json",
};
import exclusions from "../src/data/preview-exclusions.json" with {
  type: "json",
};
import profiles from "../src/data/profiles.json" with { type: "json" };
import { chooseLanguage } from "./language";
import {
  referenceCases,
  referenceCSS,
  referenceHTML,
  referenceTokens,
} from "./reference";

test("mapped component geometry and colors match independent upstream CSS", async ({
  page,
  context,
}, testInfo) => {
  test.setTimeout(120000);
  const baseCompiler = await compile(
    '@import "tailwindcss";@plugin "daisyui"{themes:false;}',
    { base: process.cwd(), onDependency: () => {} },
  );
  const candidates = [
    ...new Set(
      referenceCases.flatMap((c) =>
        [...c.adapted.matchAll(/class="([^"]+)"/g)].flatMap((m) =>
          m[1].split(" "),
        ),
      ),
    ),
  ];
  const base = baseCompiler.build(candidates);
  const external = await context.newPage();
  const failures: string[] = [];
  try {
    await page.goto("/");
    await page.locator("#theme-select").selectOption("blue");
    for (const style of Object.keys(profiles)) {
      await page.locator("#style-select").selectOption(style);
      if (!["lyra", "sera"].includes(style))
        await page.locator("#radius-select").selectOption("default");
      await page.locator("#get-code").click();
      await page.locator('[data-code="plain"]').click();
      const adapted = await page.locator("#export-code").inputValue();
      await page.locator('[data-close="code-dialog"]').click();
      const original = await referenceCSS(style);
      for (const mode of ["light", "dark"] as const) {
        await external.setContent(
          `<!doctype html><html data-theme="test"><head><style>${base}\n${adapted}\n${original}\nbody{font-family:Arial,sans-serif;padding:20px}section{padding:12px;min-width:240px}section[data-source]{color:var(--foreground)}section *,section *::before,section *::after{transition:none!important} .reference-case{display:grid;grid-template-columns:1fr 1fr;gap:30px}</style></head><body>${referenceCases.map((c, i) => `<div class="reference-case"><section data-source="${i}" class="style-${style} ${mode === "dark" ? "dark" : ""}" style="${referenceTokens(style, mode)}">${referenceHTML(c.source)}</section><section data-adapted="${i}" data-theme="neutral-blue${mode === "dark" ? "-dark" : ""}">${c.adapted}</section></div>`).join("")}</body></html>`,
        );
        for (const [cIndex, c] of referenceCases.entries()) {
          const child =
            c.adaptedSelector ??
            (
              {
                "menu item": ".menu li>button",
                accordion: "summary",
                avatar: ".avatar > div",
                "chat bubble": ".chat-bubble",
                OTP: ".otp > span",
                "table header": "th",
              } as Record<string, string>
            )[c.name] ??
            ":scope > *";
          const sourceChild =
            c.sourceSelector ??
            (c.name === "table header" ? "th" : ":scope > *");
          const source = external
            .locator(`[data-source="${cIndex}"]`)
            .locator(sourceChild)
            .first();
          const target = external
            .locator(`[data-adapted="${cIndex}"]`)
            .locator(child)
            .first();
          const metrics = (
            el: Element,
            args: { properties: string[]; pseudo?: string },
          ) => {
            const s = getComputedStyle(el, args.pseudo);
            return Object.fromEntries(
              args.properties.map((key) => [
                key,
                // Transparent shadow layers do not paint; retain every visible layer.
                key === "boxShadow"
                  ? s.boxShadow
                      .split(/, (?=[a-z])/)
                      .filter((layer) => !layer.startsWith("rgba(0, 0, 0, 0) "))
                      .join(", ") || "none"
                  : key.endsWith("Radius") &&
                      Number.parseFloat(
                        String(s[key as keyof CSSStyleDeclaration]),
                      ) >= 9999
                    ? "circle"
                    : s[key as keyof CSSStyleDeclaration],
              ]),
            );
          };
          if (c.focus) {
            await source.focus();
            expect(
              await source.evaluate((el) => el.matches(":focus-visible")),
            ).toBe(true);
          }
          if (c.hover) {
            await source.hover();
          }
          const expected = await source.evaluate(metrics, {
            properties: c.properties,
          });
          if (c.focus) {
            await target.focus();
            expect(
              await target.evaluate((el) => el.matches(":focus-visible")),
            ).toBe(true);
          }
          if (c.hover) {
            await target.hover();
          }
          const actual = await target.evaluate(metrics, {
            properties: c.properties,
            pseudo: c.pseudo,
          });
          for (const key of c.properties)
            if (actual[key] !== expected[key])
              failures.push(
                `${style} ${mode} ${c.name}.${key}: expected ${expected[key]}, received ${actual[key]}`,
              );
        }
      }
    }
  } finally {
    await external.close();
  }
  if (failures.length) {
    await writeFile(
      "test-results/reference-mismatches.json",
      JSON.stringify(failures, null, 2),
    );
    await testInfo.attach("upstream differences", {
      body: JSON.stringify(failures, null, 2),
      contentType: "application/json",
    });
  }
  expect(
    failures.slice(0, 60),
    `${failures.length} upstream differences`,
  ).toEqual([]);
});

test("native preview cards cover the pinned source and all examples survive translation", async ({
  page,
}) => {
  await page.goto("/");
  const original = await readFile(
    "tests/fixtures/shadcn/preview-02.txt",
    "utf8",
  );
  const sourceIds = [...original.matchAll(/from "[^"]+\/cards\/([^"]+)"/g)].map(
    (m) => m[1],
  );
  const current = await page
    .locator("[data-preview-card]")
    .evaluateAll((es) => es.map((e) => (e as HTMLElement).dataset.previewCard));
  expect([...current, ...Object.keys(exclusions)].sort()).toEqual(
    sourceIds.sort(),
  );
  const compositionSource = await readFile(
    "tests/fixtures/shadcn/preview.txt",
    "utf8",
  );
  const compositionIds = [
    ...compositionSource.matchAll(/from "[^"]+\/cards\/([^"]+)"/g),
  ].map((m) => m[1]);
  const implemented = await page
    .locator("[data-composition]")
    .evaluateAll((es) => es.map((e) => (e as HTMLElement).dataset.composition));
  expect(
    [...implemented, ...Object.keys(compositionExclusions)].sort(),
  ).toEqual(compositionIds.sort());
  await page.locator('[data-preview="02"]').click();
  await expect(page.locator("#panel-dashboard")).toBeVisible();
  await page
    .locator('[data-composition="github-profile"] input')
    .fill("Kept profile");
  await chooseLanguage(page, "ko-KR");
  await expect(
    page.locator('[data-composition="github-profile"] input'),
  ).toHaveValue("Kept profile");
  await expect(
    page.locator('[data-composition="shipping-address"]'),
  ).toContainText("배송 주소");
  await page
    .locator('[data-composition="book-appointment"] input[type="radio"]')
    .nth(1)
    .check();
  await expect(
    page
      .locator('[data-composition="book-appointment"] input[type="radio"]')
      .nth(1),
  ).toBeChecked();
  await page.locator('[data-preview="01"]').click();
  await page.locator("#tab-components").click();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await chooseLanguage(page, "ko-KR");
  await expect(page.locator('[data-component="chat"]')).toContainText("채팅");
  await expect(page.locator('[data-component="date"]')).toContainText(
    "달력 CSS",
  );
  await chooseLanguage(page, "en-US");
  await expect(page.locator('[data-component="chat"]')).toContainText(
    "Chat bubble",
  );
  expect(errors).toEqual([]);
  await page
    .locator('[data-component="filter"] input[type=radio]')
    .first()
    .check();
  await expect(
    page.locator('[data-component="filter"] input[type=radio]').first(),
  ).toBeChecked();
  await page.locator('[data-component="swap"] .swap').click();
  await expect(page.locator('[data-component="swap"] input')).toBeChecked();
  await expect(page.locator('[data-component="swap"] .swap-on')).toBeVisible();
  await page
    .locator('[data-component="megamenu"] [popovertarget]')
    .first()
    .click();
  await expect(
    page.locator('[data-component="megamenu"] [popover]').first(),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator('[data-component="theme-controller"] input').check();
  await expect(page.locator("#preview-frame")).toHaveAttribute(
    "data-theme",
    "neutral-dark",
  );
  const validator = page.locator('[data-component="validator"] input');
  await validator.fill("invalid");
  await validator.press("Tab");
  await expect(validator).toHaveCSS(
    "border-top-color",
    await validator.evaluate((element) =>
      getComputedStyle(element).getPropertyValue("--color-error").trim(),
    ),
  );
  await validator.fill("jamie@example.com");
  await validator.press("Tab");
  await expect(validator).toHaveCSS(
    "border-top-color",
    await validator.evaluate((element) =>
      getComputedStyle(element).getPropertyValue("--color-success").trim(),
    ),
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await chooseLanguage(page, "ko-KR");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
