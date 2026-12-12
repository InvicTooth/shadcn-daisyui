import { gunzipSync, gzipSync, strFromU8, strToU8 } from "fflate";
import { config, DATA, type ThemeConfig } from "./engine";
import { LocalizedError } from "./locales/messages";

export const MAX_PRESET_BYTES = 250_000;

export function encodePreset(state: ThemeConfig) {
  const bytes = gzipSync(strToU8(JSON.stringify(state)));
  return (
    "dc1." +
    btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""))
      .replaceAll("+", "-")
      .replaceAll("/", "_")
      .replace(/=+$/, "")
  );
}
export function decodePreset(input: string): ThemeConfig {
  if (
    input.length > MAX_PRESET_BYTES ||
    strToU8(input).length > MAX_PRESET_BYTES
  )
    throw new LocalizedError("error.presetSize");
  let text = input.trim();
  if (/^https?:/.test(text)) {
    const url = new URL(text);
    text =
      new URLSearchParams(url.hash.slice(1)).get("preset") ||
      url.searchParams.get("preset") ||
      "";
  }
  if (text.startsWith("dc1.")) {
    const bytes = Uint8Array.from(
      atob(text.slice(4).replaceAll("-", "+").replaceAll("_", "/")),
      (x) => x.charCodeAt(0),
    );
    // fflate truncates to the supplied buffer. Keep one byte to detect overflow.
    const data = gunzipSync(bytes, {
      out: new Uint8Array(MAX_PRESET_BYTES + 1),
    });
    if (data.length > MAX_PRESET_BYTES)
      throw new LocalizedError("error.presetSize");
    text = strFromU8(data);
  } else if (/^[ab][0-9A-Za-z]{1,9}$/.test(text)) {
    return officialPreset(text);
  }
  const value: unknown = JSON.parse(text);
  if (!value || typeof value !== "object" || !("style" in value))
    throw new LocalizedError("error.presetFormat");
  const c = config(value as Partial<ThemeConfig>);
  if (c.custom) {
    for (const tokens of [c.custom.light, c.custom.dark]) {
      if (!tokens || typeof tokens !== "object" || Array.isArray(tokens))
        throw new LocalizedError("error.presetTokens");
      for (const [key, val] of Object.entries(tokens)) {
        if (
          !/^[a-z][a-z0-9-]*$/.test(key) ||
          typeof val !== "string" ||
          !CSS.supports(key === "radius" ? "border-radius" : "color", val) ||
          /[{};]|url\(|var\(/i.test(val)
        )
          throw new LocalizedError("error.presetTokens");
      }
    }
  }
  return c;
}

// shadcn MIT preset format at DATA.sourceCommit. Font, icon and chart bit positions are skipped.
const { preset } = DATA;
const fields: [string, number, string[]][] = [
  ["menuColor", 3, preset.menuColors],
  ["menuAccent", 3, preset.menuAccents],
  ["radius", 4, preset.radii],
  ["", 6, []],
  ["", 6, []],
  ["theme", 6, preset.themes],
  ["baseColor", 6, preset.baseColors],
  ["style", 6, preset.styles],
  ["", 6, []],
  ["", 5, []],
];
function officialPreset(code: string) {
  let n = 0;
  for (const ch of code.slice(1))
    n =
      n * 62 +
      "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz".indexOf(
        ch,
      );
  if (!Number.isSafeInteger(n) || n >= 2 ** (code[0] === "a" ? 40 : 51))
    throw new LocalizedError("error.presetCode");
  const result: Record<string, string> = {};
  let offset = 0;
  for (const [key, bits, values] of fields.slice(0, code[0] === "a" ? 8 : 10)) {
    if (key)
      result[key] =
        values[Math.floor(n / 2 ** offset) % 2 ** bits] || values[0];
    offset += bits;
  }
  if (result.theme === result.baseColor) result.theme = "base";
  return config(result);
}
