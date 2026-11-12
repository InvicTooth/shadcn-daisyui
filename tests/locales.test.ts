import { expect, test } from "bun:test";
import { createI18n, PREFERENCE_KEY } from "../src/locales";
import english from "../src/locales/en-US.json";
import korean from "../src/locales/ko-KR.json";
import { describeError, LocalizedError } from "../src/locales/messages";

test("English and Korean catalogs have matching keys and placeholders", () => {
  expect(Object.keys(english).sort()).toEqual(Object.keys(korean).sort());
  const placeholders = (text: string) =>
    [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  for (const key of Object.keys(korean) as (keyof typeof korean)[]) {
    expect(english[key].length).toBeGreaterThan(0);
    expect(korean[key].length).toBeGreaterThan(0);
    expect(placeholders(english[key])).toEqual(placeholders(korean[key]));
  }
});
test("language detection follows fq4's saved preference, first supported language and English fallback", () => {
  const stored = new Map<string, string>();
  const storage = {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => {
      stored.set(key, value);
    },
  };
  expect(createI18n(["fr-FR", "ko"], storage).locale).toBe("ko-KR");
  expect(createI18n(["en-GB", "ko-KR"], storage).locale).toBe("en-US");
  expect(createI18n(["fr-FR"], storage).locale).toBe("en-US");
  const i18n = createI18n(["ko-KR"], storage);
  i18n.setLocale("en-US");
  expect(stored.get(PREFERENCE_KEY)).toBe("en-US");
  expect(createI18n(["ko-KR"], storage).locale).toBe("en-US");
  stored.set(PREFERENCE_KEY, "unsupported");
  expect(createI18n(["ko-KR"], storage).locale).toBe("ko-KR");
});
test("active messages retain their arguments and translate after a language change", () => {
  const i18n = createI18n(["ko"]);
  const message = describeError(
    new LocalizedError("error.importVariable", { name: "--primary" }),
  );
  expect(i18n.text(message)).toContain("--primary은 완성된 색상값");
  i18n.setLocale("en-US");
  expect(i18n.text(message)).toBe(
    "Use a resolved color for --primary. var() references are not supported.",
  );
  expect(i18n.text(describeError(new SyntaxError("Invalid JSON")))).toBe(
    english["error.presetFormat"],
  );
  expect(i18n.text({ key: "studio.colorCount", values: { count: 31 } })).toBe(
    "31 colors",
  );
});
test("unavailable preference storage still permits language switching", () => {
  const i18n = createI18n(["ko"], {
    getItem() {
      throw new Error("blocked");
    },
    setItem() {
      throw new Error("blocked");
    },
  });
  expect(i18n.text("action.settings")).toBe("설정");
  i18n.setLocale("en-US");
  expect(i18n.text("action.settings")).toBe("Settings");
});
