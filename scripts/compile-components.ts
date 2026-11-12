import { compile } from "@tailwindcss/node";
import { transform } from "lightningcss";
import data from "../src/data/themes.json";
import { componentMap } from "./component-map";

export async function compileComponents(source: string) {
  const blocks = Object.entries(componentMap).map(([name, selector]) => {
    const block = new RegExp(`\\.cn-${name}\\s*\\{([^{}]*)\\}`).exec(source);
    // Some profiles intentionally omit a rule and keep the structural default.
    if (!block) return "";
    // A font family belongs to the consuming project. Typography sizes remain.
    const body = block[1]
      .replace(/\bfont-(?:sans|mono|serif)\b/g, "")
      .replaceAll("var(--radius-", "var(--ad-radius-");
    return `.theme-scope ${selector} {${body}}`;
  });
  const colors = Object.keys(data.palettes.neutral.light).filter(
    (x) => x !== "radius",
  );
  const theme =
    colors.map((name) => `--color-${name}:var(--sc-${name});`).join("") +
    Object.entries(data.radiusScale)
      .map(([name]) => `--radius-${name}:var(--ad-radius-${name});`)
      .join("");
  const compiler = await compile(
    `@import "tailwindcss/theme.css" theme(inline);\n@import "tw-animate-css";\n@theme inline {${theme}}\n@utility no-scrollbar { scrollbar-width: none; &::-webkit-scrollbar {display:none;} }\n@custom-variant dark (&:where([data-theme$="-dark"],[data-theme$="-dark"] *));\n${blocks.join("\n")}`,
    { base: process.cwd(), onDependency: () => {} },
  );
  const css = compiler.build([]);
  return Buffer.from(
    transform({
      filename: "components.css",
      code: Buffer.from(css),
      minify: true,
    }).code,
  ).toString();
}
