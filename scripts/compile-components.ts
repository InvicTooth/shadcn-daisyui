import { compile } from "@tailwindcss/node";
import { transform } from "lightningcss";
import data from "../src/data/themes.json";
import { TOKEN_VARIABLES, token } from "../src/tokens";
import { componentMap } from "./component-map";

export async function compileComponents(source: string) {
  const colorRole = new RegExp(
    `(?<=-)(${Object.keys(TOKEN_VARIABLES)
      .filter((name) => name !== "radius")
      .join("|")})(?=/|!|$)`,
    "g",
  );
  const blocks = Object.entries(componentMap).map(([name, selector]) => {
    const block = new RegExp(`\\.cn-${name}\\s*\\{([^{}]*)\\}`).exec(source);
    // Some profiles intentionally omit a rule and keep the structural default.
    if (!block) return "";
    // Native daisyUI/HTML owns states; shadcn slots, groups and data states do not apply.
    // A font family belongs to the consuming project. Typography sizes remain.
    const body = block[1]
      .replace(/@apply\s+([^;]+);/g, (_, utilities: string) => {
        const supported = utilities
          .split(/\s+/)
          .filter(
            (utility) =>
              !/^(?:font-sans|font-mono|font-serif)$/.test(utility) &&
              !/data-|group-/.test(utility),
          )
          .map((utility) => utility.replace(colorRole, "source-$1"))
          .map((utility) =>
            /(?:^|:)(?:transition(?:-|$)|duration-|delay-|ease-|animate-)/.test(
              utility,
            )
              ? `motion-safe:${utility}`
              : utility,
          );
        return `@apply ${supported.join(" ")};`;
      })
      .replaceAll("var(--radius-", "var(--ad-radius-");
    return `${selector} {${body}}`;
  });
  const colors = Object.keys(TOKEN_VARIABLES).filter((x) => x !== "radius");
  const theme =
    colors.map((name) => `--color-source-${name}:${token(name)};`).join("") +
    Object.entries(data.radiusScale)
      .map(([name]) => `--radius-${name}:var(--ad-radius-${name});`)
      .join("");
  const compiler = await compile(
    `@import "tailwindcss/theme.css" theme(inline);\n@theme inline {${theme}}\n@utility no-scrollbar { scrollbar-width: none; &::-webkit-scrollbar {display:none;} }\n@custom-variant dark (&:where([data-theme$="-dark"],[data-theme$="-dark"] *));\n${blocks.join("\n")}`,
    { base: process.cwd(), onDependency: () => {} },
  );
  const css = compiler.build([]);
  const section = (styles: boolean) =>
    Buffer.from(
      transform({
        filename: "components.css",
        code: Buffer.from(css),
        minify: true,
        visitor: {
          Rule: {
            style(rule) {
              if (
                !styles &&
                !rule.value.selectors.every((selector) =>
                  ["universal", "pseudo-element"].includes(selector[0].type),
                )
              )
                return [];
            },
            property() {
              if (styles) return [];
            },
            "layer-block"() {
              if (styles) return [];
            },
            "layer-statement"() {
              if (styles) return [];
            },
          },
        },
      }).code,
    ).toString();
  // Property registration must stay global; component rules can share one scope.
  return { globals: section(false), rules: section(true) };
}
