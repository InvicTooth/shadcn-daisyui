import { devDependencies } from "../package.json";
import { ADAPTER, normalizeStyle } from "./adapter";
import { componentCSS } from "./components";
import styles from "./data/component-styles.json";
import SOURCE_LICENSE from "./data/shadcn-license.txt?raw";
import rawData from "./data/themes.json";
import { LocalizedError } from "./locales/messages";
import { TOKEN_VARIABLES, token } from "./tokens";
export type Tokens = Record<string, string>;
export type Mode = "light" | "dark";
export type CustomTheme = { light: Tokens; dark: Tokens };
export interface ThemeConfig {
  style: string;
  baseColor: string;
  theme: string;
  radius: string;
  menuAccent: string;
  menuColor: string;
  rtl: boolean;
  pointer: boolean;
  preview: string;
  mode: Mode;
  name: string;
  view: string;
  locks: string[];
  custom: CustomTheme | null;
}
export interface BuildOptions {
  defaultTheme?: boolean;
  header?: boolean;
  themeOnly?: boolean;
  controllers?: boolean;
}
export const DATA = rawData as Omit<typeof rawData, "palettes"> & {
  palettes: Record<string, { title: string; light: Tokens; dark: Tokens }>;
};
export const DEFAULTS: ThemeConfig = Object.freeze({
  style: DATA.defaultStyle,
  baseColor: "neutral",
  theme: "base",
  radius: "default",
  menuAccent: "subtle",
  menuColor: "default",
  rtl: false,
  pointer: false,
  preview: "01",
  mode: "light",
  name: "",
  view: "cards",
  locks: [] as string[],
  custom: null,
});
export const STYLE_NAMES = Object.keys(ADAPTER.profiles);
export const TITLES: Record<string, string> = {
  nova: "Nova",
  vega: "Vega",
  maia: "Maia",
  lyra: "Lyra",
  mira: "Mira",
  luma: "Luma",
  sera: "Sera",
  rhea: "Rhea",
};
const SCALE: Record<string, number> = DATA.radiusScale;
export const pick = <T>(array: T[]) =>
  array[Math.floor(Math.random() * array.length)];
export const title = (key: string) =>
  DATA.palettes[key]?.title || TITLES[key] || key;
const slug = (text: string) =>
  String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
export const esc = (text: string) =>
  String(text).replace(
    /[&<>"']/g,
    (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        ch
      ] ?? ch,
  );
export function config(input: Partial<ThemeConfig> = {}) {
  const c = {
    ...DEFAULTS,
    ...Object.fromEntries(
      Object.entries(input).filter(([key]) => Object.hasOwn(DEFAULTS, key)),
    ),
  };
  c.style = normalizeStyle(c.style);
  if (!DATA.baseColorNames.includes(c.baseColor)) c.baseColor = "neutral";
  if (c.theme !== "base" && !DATA.accentNames.includes(c.theme))
    c.theme = "base";
  if (!DATA.radiusOptions.some((r) => r.name === c.radius))
    c.radius = "default";
  c.mode = c.mode === "dark" ? "dark" : "light";
  if (!DATA.preset.menuAccents.includes(c.menuAccent))
    c.menuAccent = DEFAULTS.menuAccent;
  if (!DATA.preset.menuColors.includes(c.menuColor))
    c.menuColor = DEFAULTS.menuColor;
  c.rtl = c.rtl === true;
  c.pointer = c.pointer === true;
  c.preview = c.preview === "02" ? "02" : "01";
  c.name = String(c.name || "").slice(0, 48);
  c.locks = Array.isArray(c.locks)
    ? c.locks.filter((x) => Object.hasOwn(DEFAULTS, x))
    : [];
  c.view = ["cards", "components", "tokens"].includes(c.view)
    ? c.view
    : "cards";
  if (c.custom && (!c.custom.light || !c.custom.dark)) c.custom = null;
  return c;
}
export function themeName(c: ThemeConfig) {
  const auto = c.custom
    ? "custom"
    : c.baseColor + (c.theme === "base" ? "" : `-${c.theme}`);
  let n = slug(c.name) || auto;
  if (!/^[a-z]/.test(n)) n = `theme-${n}`;
  if (n === "studio") n = "studio-theme";
  return n;
}
export function hasFixedRadius(style: string) {
  return ADAPTER.profiles[style].fixedRadius;
}
export function radius(c: ThemeConfig) {
  if (hasFixedRadius(c.style) || c.radius === "none") return "0px";
  const option = DATA.radiusOptions.find((x) => x.name === c.radius);
  return option?.value || c.custom?.light.radius || DATA.defaultRadius;
}
export function sourceTokens(c: ThemeConfig, mode: Mode) {
  const base = DATA.palettes[c.baseColor];
  const theme = DATA.palettes[c.theme === "base" ? c.baseColor : c.theme];
  let result = { ...base.light, ...theme.light };
  if (mode === "dark") result = { ...result, ...base.dark, ...theme.dark };
  if (c.custom)
    result = {
      ...result,
      ...c.custom.light,
      ...(mode === "dark" ? c.custom.dark : {}),
    };
  if (c.menuAccent === "bold") {
    result.accent = result.primary;
    result["accent-foreground"] = result["primary-foreground"];
  }
  result.radius = radius(c);
  return result;
}
/* Contrast policy for the daisyUI-only error-content token. OKLCH -> linear RGB. */
function luminance(value: string) {
  const m = /oklch\(\s*([.\d]+)(%?)\s+([.\d]+)\s+([.\d]+)/i.exec(value);
  if (m) {
    const L = Number(m[1]) / (m[2] ? 100 : 1),
      C = Number(m[3]),
      h = (Number(m[4]) * Math.PI) / 180;
    const a = C * Math.cos(h),
      b = C * Math.sin(h);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const mm = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const clamp = (n: number) => Math.min(1, Math.max(0, n));
    return (
      0.2126 * clamp(4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s) +
      0.7152 * clamp(-1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s) +
      0.0722 * clamp(-0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s)
    );
  }
  let rgb = null;
  if (/^#[a-f0-9]{6}$/i.test(value))
    rgb = [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16) / 255);
  if (/^#[a-f0-9]{3}$/i.test(value))
    rgb = [1, 2, 3].map((i) => parseInt(value[i] + value[i], 16) / 255);
  if (rgb) {
    const l = rgb.map((v) =>
      v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
    );
    return l[0] * 0.2126 + l[1] * 0.7152 + l[2] * 0.0722;
  }
  return 0.3;
}
function contentOn(color: string) {
  const y = luminance(color);
  return (y + 0.05) / 0.05 > 1.05 / (y + 0.05)
    ? "oklch(0.145 0 0)"
    : "oklch(0.985 0 0)";
}
function mappedRadius(rule: string, fallback: string) {
  const v = /border-radius:([^;]+)/.exec(rule || "")?.[1] || fallback;
  return v.replace(/var\(--ad-radius-([a-z0-9]+)\)/g, (_, k) =>
    k === "lg"
      ? "var(--sc-radius)"
      : `calc(var(--sc-radius) * ${SCALE[k] || 1})`,
  );
}
export function themeTokens(c: ThemeConfig, mode: Mode) {
  const t = sourceTokens(c, mode),
    p = ADAPTER.profiles[c.style];
  const d: Tokens = {};
  for (const [source, variable] of Object.entries(TOKEN_VARIABLES))
    d[variable] = t[source];
  d["--color-base-300"] =
    "color-mix(in oklab, var(--color-base-200) 92%, var(--color-base-content))";
  d["--color-neutral"] = "var(--color-base-content)";
  d["--color-neutral-content"] = "var(--color-base-100)";
  for (const [role, palette] of Object.entries({
    info: "blue",
    success: "green",
    warning: "amber",
  })) {
    const source = DATA.palettes[palette][mode];
    d[`--color-${role}`] = source.primary;
    d[`--color-${role}-content`] = source["primary-foreground"];
  }
  d["--color-error-content"] = contentOn(t.destructive);
  d["--radius-selector"] = mappedRadius(p.rules.checkbox, "0.25rem");
  d["--radius-field"] = mappedRadius(p.rules.input, "var(--sc-radius)");
  d["--radius-box"] = mappedRadius(
    p.rules.card,
    "calc(var(--sc-radius) * 1.4)",
  );
  d["--size-field"] = `calc(${p.buttonHeights.default} / 10)`;
  const selectorSize = /width:([^;]+)/.exec(p.rules.checkbox)?.[1] || "1rem";
  d["--size-selector"] = `calc(${selectorSize} / 6)`;
  d["--border"] = "1px";
  d["--depth"] = "0";
  d["--noise"] = "0";
  return d;
}
const declarations = (values: Tokens, indent = "  ") =>
  Object.entries(values)
    .map(([k, v]) => `${indent}${k}: ${v};`)
    .join("\n");
const controllerSelector = (theme: string) =>
  `:root:has(input.theme-controller[value="${theme}"]:checked)`;
function scopeFor(name: string, defaultTheme: boolean, controllers: boolean) {
  return `:is(${defaultTheme ? ":root:not([data-theme]), " : ""}${controllers ? `${controllerSelector(name)},${controllerSelector(`${name}-dark`)},` : ""}[data-theme="${name}"], [data-theme="${name}-dark"])`;
}
function utilityCSS(c: ThemeConfig) {
  let out = `& { background-color: ${token("background")}; color: ${token("foreground")}; }\n`;
  out += "& .text-muted-foreground { color: var(--sc-muted-foreground); }\n";
  if (c.menuColor.startsWith("inverted"))
    out += `& :is(.menu,.dropdown-content) { background: ${token("foreground")}; color: ${token("background")}; }\n& :is(.menu li > :is(a,button,summary)):is(:hover,:focus-visible,.menu-active,[aria-selected=true]) { background: color-mix(in oklab,${token("background")} 14%,transparent); color: ${token("background")}; }\n`;
  if (c.menuColor.endsWith("translucent")) {
    const surface = c.menuColor.startsWith("inverted")
      ? "foreground"
      : "popover";
    out += `& :is(.menu,.dropdown-content) { background: color-mix(in oklab,${token(surface)} 80%,transparent); backdrop-filter: blur(16px); }\n`;
  }
  out += `& :is(button,[role="button"]):not(:disabled) { cursor: ${c.pointer ? "pointer" : "default"}; }\n`;
  if (c.rtl)
    out +=
      "& { direction: rtl; }\n& :is(.input,.textarea,.select,th,.collapse-title) { text-align:start; }\n& .directional { transform:scaleX(-1); }\n";
  return out;
}
export function build(
  c0: Partial<ThemeConfig>,
  format = "plain",
  options: BuildOptions = {},
) {
  const c = config(c0),
    name = themeName(c),
    defaultTheme = options.defaultTheme !== false,
    controllers = options.controllers !== false;
  const modeTokens = {
    light: themeTokens(c, "light"),
    dark: themeTokens(c, "dark"),
  };
  if (options.themeOnly) {
    for (const tokens of Object.values(modeTokens)) {
      const radius = tokens["--sc-radius"];
      for (const [key, value] of Object.entries(tokens)) {
        if (key.startsWith("--sc-")) delete tokens[key];
        else tokens[key] = value.replaceAll("var(--sc-radius)", radius);
      }
    }
  } else {
    // Dark variants follow the active tokens, including OS and controller selection.
    modeTokens.light["--ad-mode"] = "light";
    modeTokens.dark["--ad-mode"] = "dark";
  }
  let out = "";
  if (options.header !== false) {
    const direction = c.rtl ? ' dir="rtl"' : "";
    out = `/* daisyUI / create — ${name}\n * Style: ${TITLES[c.style]} | Base: ${title(c.baseColor)} | Theme: ${c.custom ? "Imported CSS" : title(c.theme === "base" ? c.baseColor : c.theme)}\n * Requires daisyUI ${devDependencies.daisyui}. ${format === "plugin" ? 'Tailwind CSS 4 required. Append after your existing @plugin "daisyui".' : "Load after your existing daisyUI CSS."}\n * Light: <html data-theme="${name}"${direction}>\n * Dark:  <html data-theme="${name}-dark"${direction}>\n * ${defaultTheme ? "No data-theme: follows the system light/dark preference." : "Explicit data-theme is required."}\n * Color defaults for info/success/warning/base-300 are mapper policies.\n * shadcn source: ${DATA.sourceCommit}; style adapter supports the shown components.\n * Geometry is scoped to this theme. No browser JavaScript is required.\n */\n\n`;
    out += `/* ${SOURCE_LICENSE.replace(/\*\//g, "* /")} */\n\n`;
  }
  for (const mode of ["light", "dark"] as const) {
    const theme = mode === "light" ? name : `${name}-dark`;
    if (format === "plugin") {
      out += `@plugin "daisyui/theme" {\n  name: "${theme}";\n  default: ${mode === "light" && defaultTheme};\n  prefersdark: ${mode === "dark" && defaultTheme};\n  themecontroller: ${controllers};\n  color-scheme: ${mode};\n${declarations(modeTokens[mode])}\n}\n\n`;
    } else
      out += `${mode === "light" && defaultTheme ? ":root:not([data-theme]),\n" : ""}[data-theme="${theme}"]${controllers ? `,\n${controllerSelector(theme)}` : ""} {\n  color-scheme: ${mode};\n${declarations(modeTokens[mode])}\n}\n\n`;
  }
  if (format !== "plugin" && defaultTheme)
    out += `@media (prefers-color-scheme: dark) {\n  :root:not([data-theme]) {\n    color-scheme: dark;\n${declarations(modeTokens.dark, "    ")}\n  }\n}\n\n`;
  if (!options.themeOnly) {
    const scope = scopeFor(name, defaultTheme, controllers);
    const geometry = styles[c.style as keyof typeof styles];
    out += "/* Component geometry and states. Load with the theme. */\n";
    // Keep property registrations global and stop styling at each nested theme.
    out += `${geometry.globals}\n@scope (${scope}) to ([data-theme]) {\n:scope {\n`;
    out += [
      ADAPTER.buildCSS(c.style),
      geometry.rules,
      componentCSS(),
      utilityCSS(c),
    ].join("\n");
    out += "}\n}\n";
  }
  return out;
}
export function parseImport(text: string): CustomTheme {
  if (typeof CSSStyleSheet === "undefined")
    throw new LocalizedError("error.importUnsupported");
  if (text.length > 150000) throw new LocalizedError("error.importSize");
  if (/@import|url\s*\(/i.test(text))
    throw new LocalizedError("error.importExternal");
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(text);
  const light: Tokens = {},
    dark: Tokens = {};
  for (const rule of sheet.cssRules) {
    if (!(rule instanceof CSSStyleRule)) continue;
    const sels = rule.selectorText.split(",").map((s) => s.trim());
    const target = sels.includes(":root")
      ? light
      : sels.includes(".dark")
        ? dark
        : null;
    if (!target) continue;
    for (const name of rule.style) {
      if (!/^--[a-z][a-z0-9-]*$/.test(name)) continue;
      const k = name.slice(2),
        value = rule.style.getPropertyValue(name).trim();
      if (/var\(|[{};]/i.test(value))
        throw new LocalizedError("error.importVariable", { name });
      if (k === "radius") {
        if (!CSS.supports("border-radius", value))
          throw new LocalizedError("error.importRadius");
        target[k] = value;
      } else if (CSS.supports("color", value)) {
        target[k] = value;
      }
    }
  }
  if (!light.background || !light.primary || !light.foreground)
    throw new LocalizedError("error.importRequired");
  const hasDark = Object.keys(dark).length > 0;
  if (!hasDark) throw new LocalizedError("error.importDark");
  return { light, dark };
}
