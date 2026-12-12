import { expect, test } from "bun:test";
import { compile } from "@tailwindcss/node";
import { ADAPTER } from "../src/adapter";
import {
  build,
  config,
  radius,
  sourceTokens,
  themeTokens,
} from "../src/engine";

test("preserves source color roles and avoids the --border color/width collision", () => {
  const c = config({ mode: "dark", baseColor: "stone", theme: "blue" });
  const source = sourceTokens(c, "dark");
  const mapped = themeTokens(c, "dark");
  expect(mapped["--border"]).toBe("1px");
  expect(mapped["--sc-border"]).toBe(source.border);
  expect(mapped["--color-primary"]).toBe(source.primary);
  expect(mapped["--sc-card"]).toBe(source.card);
  expect(mapped["--sc-input"]).toBe(source.input);
});

test("all installed daisyUI theme variables are supplied for every profile and mode", async () => {
  const native = JSON.parse(
    (await Bun.file("node_modules/daisyui/theme/light/object.js").text())
      .replace(/^export default /, "")
      .replace(/;\s*$/, ""),
  );
  const keys = Object.keys(native).filter((key) => key.startsWith("--"));
  for (const style of Object.keys(ADAPTER.profiles)) {
    for (const mode of ["light", "dark"] as const) {
      const tokens = themeTokens(config({ style }), mode);
      expect(
        keys.filter((key) => !tokens[key]),
        `${style} ${mode}`,
      ).toEqual([]);
    }
    const css = build({ style }, "plain", { themeOnly: true });
    const names = new Set([...css.matchAll(/\s(--[\w-]+):/g)].map((m) => m[1]));
    expect([...names].sort()).toEqual([...keys].sort());
  }
});

test("exports only referenced extension tokens and avoids duplicate common roles", () => {
  for (const style of Object.keys(ADAPTER.profiles))
    for (const format of ["plain", "plugin"]) {
      const css = build({ style }, format);
      const references = new Set(
        [...css.matchAll(/var\(\s*(--sc-[\w-]+)/g)].map((match) => match[1]),
      );
      const declarations = new Set(
        [...css.matchAll(/\s(--sc-[\w-]+):/g)].map((match) => match[1]),
      );
      expect([...declarations].sort()).toEqual([...references].sort());
      expect(css).not.toMatch(
        /--sc-(?:primary|secondary|accent|destructive|background|foreground|muted|sidebar)\s*[:)]|--sc-chart-|--sc-sidebar-/,
      );
      expect(css).not.toMatch(/(--[\w-]+):\s*var\(\1\)/);
      expect(css).not.toMatch(/\[data-(?:slot|size|variant|state|open|closed)/);
      expect(Buffer.byteLength(css)).toBeLessThan(100_000);
      const themeOnly = build({ style }, format, { themeOnly: true });
      expect(themeOnly).not.toMatch(/--sc-|--ad-|Component geometry/);
    }
});

test("inherits root tokens and radius when importing partial dark overrides", () => {
  const c = config({
    custom: {
      light: {
        background: "#fff",
        foreground: "#111",
        primary: "#246",
        radius: "12px",
      },
      dark: { primary: "#acf" },
    },
    menuAccent: "bold",
  });
  const dark = sourceTokens(c, "dark");
  expect(dark.background).toBe("#fff");
  expect(dark.primary).toBe("#acf");
  expect(dark.accent).toBe("#acf");
  expect(dark.radius).toBe("12px");
});

test("normalizes stored options and forces square styles to zero radius", () => {
  expect(config().style).toBe("rhea");
  expect(config({ style: "missing", baseColor: "missing" }).style).toBe(
    config().style,
  );
  const square = config({ style: "sera", radius: "large" });
  expect(radius(square)).toBe("0px");
  expect(radius(config({ ...square, style: "nova" }))).toBe("0.875rem");
  expect(build({ name: "studio" }, "plain")).toContain(
    '[data-theme="studio-theme"]',
  );
});

test("disabling theme controllers also disables native plugin selectors", async () => {
  const result = await compile(
    '@import "tailwindcss";@plugin "daisyui"{themes:false;}' +
      build({}, "plugin", { controllers: false, defaultTheme: false }),
    { base: process.cwd(), onDependency: () => {} },
  );
  const css = result.build(["btn", "theme-controller"]);
  expect(css).not.toContain(":has(input.theme-controller");
  expect(css).not.toContain("themecontroller:");
  expect(css).toContain('[data-theme="neutral"]');
});

for (const style of Object.keys(ADAPTER.profiles))
  test(`${style}: exported Tailwind theme compiles with installed daisyUI`, async () => {
    const result = await compile(
      '@import "tailwindcss";\n@plugin "daisyui" {themes:false;}\n' +
        build({ style }, "plugin"),
      { base: process.cwd(), onDependency: () => {} },
    );
    const css = result.build([
      "btn",
      "btn-primary",
      "btn-xs",
      "btn-sm",
      "btn-lg",
      "input",
      "card",
      "checkbox",
      "toggle",
    ]);
    expect(css).not.toContain("@plugin");
    expect(css).toContain("--sc-border");
    expect(css).toContain('[data-theme="neutral-dark"]');
    expect(css).not.toContain("undefined");
    expect(css).not.toContain("NaN");
  });

test("old saved font options are discarded and exports leave the host font alone", () => {
  const c = config(
    JSON.parse(
      '{"font":"geist","fontHeading":"inter","locks":["font","fontHeading","style"],"style":"vega"}',
    ),
  );
  expect(c.style).toBe("vega");
  expect(c).not.toHaveProperty("font");
  expect(c).not.toHaveProperty("fontHeading");
  expect(c.locks).toEqual(["style"]);
  for (const format of ["plain", "plugin"]) {
    expect(build(c, format)).not.toMatch(
      /@font-face|--sc-font-|font-family:|data:font\//,
    );
  }
});
