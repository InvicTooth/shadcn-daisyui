import { gunzipSync, gzipSync, strFromU8, strToU8 } from "fflate";
import { config, DATA, type ThemeConfig } from "./engine";
import { LocalizedError } from "./locales/messages";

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
  let text = input.trim();
  if (text.length > 250000) throw new LocalizedError("error.presetSize");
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
    // Limit decompression output before parsing untrusted presets.
    const data = gunzipSync(bytes, { out: new Uint8Array(250000) });
    text = strFromU8(data).replace(/\0+$/, "");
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
// Arrays are the upstream compatibility order, not display order.
const themes = [
  "neutral",
  "stone",
  "zinc",
  "gray",
  "amber",
  "blue",
  "cyan",
  "emerald",
  "fuchsia",
  "green",
  "indigo",
  "lime",
  "orange",
  "pink",
  "purple",
  "red",
  "rose",
  "sky",
  "teal",
  "violet",
  "yellow",
  "mauve",
  "olive",
  "mist",
  "taupe",
];
const fields: [string, number, string[]][] = [
  [
    "menuColor",
    3,
    ["default", "inverted", "default-translucent", "inverted-translucent"],
  ],
  ["menuAccent", 3, ["subtle", "bold"]],
  ["radius", 4, DATA.radiusOptions.map((x) => x.name)],
  ["", 6, []],
  ["", 6, []],
  ["theme", 6, themes],
  [
    "baseColor",
    6,
    ["neutral", "stone", "zinc", "gray", "mauve", "olive", "mist", "taupe"],
  ],
  [
    "style",
    6,
    ["nova", "vega", "maia", "lyra", "mira", "luma", "sera", "rhea"],
  ],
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
