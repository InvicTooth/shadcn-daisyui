import english from "./en-US.json" with { type: "json" };
import korean from "./ko-KR.json" with { type: "json" };
import type { Message, MessageKey, TextMessage } from "./messages";

export type Locale = "ko-KR" | "en-US";
export const PREFERENCE_KEY = "daisy-create.locale";
const catalogs: Record<Locale, Record<MessageKey, string>> = {
  "ko-KR": korean,
  "en-US": english,
};
export const isLocale = (value: string): value is Locale =>
  value === "ko-KR" || value === "en-US";

// fq4's preference/detection/interpolation contract, without its Preact state.
export function createI18n(
  languages: readonly string[],
  storage?: Pick<Storage, "getItem" | "setItem">,
) {
  let preferred: string | null = null;
  try {
    preferred = storage?.getItem(PREFERENCE_KEY) ?? null;
  } catch {
    /* Storage may be disabled. */
  }
  const supported = languages.find((language) =>
    /^(ko|en)(-|$)/i.test(language),
  );
  let locale: Locale =
    preferred && isLocale(preferred)
      ? preferred
      : /^ko(-|$)/i.test(supported ?? "")
        ? "ko-KR"
        : "en-US";
  return {
    get locale() {
      return locale;
    },
    text(message: TextMessage | null): string {
      if (!message) return "";
      const { key, values } =
        typeof message === "string"
          ? { key: message, values: undefined }
          : message;
      return catalogs[locale][key].replace(
        /\{(\w+)\}/g,
        (placeholder, name: string) => String(values?.[name] ?? placeholder),
      );
    },
    setLocale(value: Locale) {
      locale = value;
      try {
        storage?.setItem(PREFERENCE_KEY, value);
      } catch {
        /* Switching still works in memory. */
      }
    },
  };
}
let storage: Storage | undefined;
try {
  if (typeof window !== "undefined") storage = window.localStorage;
} catch {
  /* Use browser preferences without persistence. */
}
export const i18n = createI18n(
  typeof navigator !== "undefined" ? (navigator.languages ?? []) : [],
  storage,
);
export const t = (message: TextMessage | null) => i18n.text(message);
export const messageHTML = (key: MessageKey) =>
  `<span data-i18n="${key}"></span>`;

export function translateDOM(root: ParentNode) {
  for (const element of root.querySelectorAll<HTMLElement>("[data-i18n]")) {
    element.textContent = t({
      key: element.dataset.i18n as MessageKey,
      values: values(element),
    });
  }
  for (const attribute of [
    "aria-label",
    "title",
    "placeholder",
    "data-tip",
    "content",
  ]) {
    for (const element of root.querySelectorAll<HTMLElement>(
      `[data-i18n-${attribute}]`,
    )) {
      element.setAttribute(
        attribute,
        t({
          key: element.getAttribute(`data-i18n-${attribute}`) as MessageKey,
          values: values(element),
        }),
      );
    }
  }
}
function values(element: HTMLElement): Message["values"] {
  return element.dataset.i18nValues
    ? JSON.parse(element.dataset.i18nValues)
    : undefined;
}
export function translatedHTML(markup: string, exporting = false) {
  const template = document.createElement("template");
  template.innerHTML = markup;
  translateDOM(template.content);
  if (exporting)
    for (const element of template.content.querySelectorAll("*"))
      for (const attribute of element.getAttributeNames())
        if (attribute.startsWith("data-i18n"))
          element.removeAttribute(attribute);
  return template.innerHTML;
}
