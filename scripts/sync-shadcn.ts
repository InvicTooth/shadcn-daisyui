import { createHash } from "node:crypto";
import JSON5 from "json5";
import { compileComponents } from "./compile-components";
import { compileProfile, fingerprint } from "./compile-profile";
import { componentMap } from "./component-map";

// Parse literal data without executing downloaded TypeScript. Fail on syntax changes.
function constant(text: string, name: string): unknown {
  const match = new RegExp(
    `\\bconst ${name}(?:\\s*:[^=]+)?\\s*=\\s*(\\[[\\s\\S]*?\\](?= as const|\\n)|\\{[\\s\\S]*?\\n\\}|"[^"]*")`,
  ).exec(text);
  if (!match) throw new Error(`Missing literal upstream constant ${name}`);
  return JSON5.parse(match[1]);
}
async function get(url: string) {
  const response = await fetch(url, {
    headers: { "User-Agent": "shadcn-daisyui-theme-builder" },
  });
  if (!response.ok) throw new Error(`${response.status} fetching ${url}`);
  return response.text();
}
const current = await Bun.file("src/data/themes.json").json();
const ref: string =
  process.argv[2] ||
  JSON.parse(
    await get("https://api.github.com/repos/shadcn-ui/ui/commits/main"),
  ).sha;
if (!/^[a-f0-9]{40}$/.test(ref))
  throw new Error("Pass a full shadcn commit SHA");
const raw = (path: string, commit = ref) =>
  get(`https://raw.githubusercontent.com/shadcn-ui/ui/${commit}/${path}`);
const [themesText, configText, baseColorsText, stylesText, license] =
  await Promise.all([
    raw("apps/v4/registry/themes.ts"),
    raw("apps/v4/registry/config.ts"),
    raw("apps/v4/registry/base-colors.ts"),
    raw("apps/v4/registry/styles.tsx"),
    raw("LICENSE.md"),
  ]);
const previewSource = await raw(
  "apps/v4/registry/bases/base/blocks/preview-02/index.tsx",
);
const compositionSource = await raw(
  "apps/v4/registry/bases/base/blocks/preview/index.tsx",
);
const buttonSource = await raw("apps/v4/registry/bases/base/ui/button.tsx");
const presetSource = await raw("packages/registry/src/preset/preset.ts");
const presetFormatHash = createHash("sha256")
  .update(presetSource)
  .digest("hex");
const previousPresetHash =
  current.presetFormatHash ??
  createHash("sha256")
    .update(
      await raw("packages/registry/src/preset/preset.ts", current.sourceCommit),
    )
    .digest("hex");
if (presetFormatHash !== previousPresetHash)
  throw new Error(
    "Upstream preset format changed. Review src/presets.ts before updating the reviewed presetFormatHash.",
  );
const styleHashes: Record<string, string> = {};
const profiles: Record<
  string,
  Awaited<ReturnType<typeof compileProfile>>["profile"]
> = {};
const componentStyles: Record<
  string,
  Awaited<ReturnType<typeof compileComponents>>
> = {};
const componentRules: Record<string, string[]> = {};
const referenceStyles: Record<string, string> = {};
// STYLES includes JSX icons, so read only the literal names.
const styleNames = Array.from(
  stylesText.matchAll(/^ {4}name: "([a-z][a-z0-9-]*)",$/gm),
  (match) => match[1],
);
const reviewedStyles = Object.keys(current.styleHashes);
if (
  styleNames.length !== reviewedStyles.length ||
  !reviewedStyles.every((name) => styleNames.includes(name))
)
  throw new Error(
    "Upstream style list changed. Review the supported styles before syncing.",
  );
for (const name of styleNames) {
  const path = `apps/v4/registry/styles/style-${name}.css`;
  const css = await raw(path);
  referenceStyles[name] = css;
  const present = (source: string) =>
    Object.keys(componentMap).filter((name) =>
      new RegExp(`\\.cn-${name}\\s*\\{`).test(source),
    );
  componentRules[name] = present(css);
  const previousRules: string[] =
    current.componentRules?.[name] ??
    present(await raw(path, current.sourceCommit));
  const removed = previousRules.filter(
    (rule) => !componentRules[name].includes(rule),
  );
  if (removed.length)
    throw new Error(
      `${name} removed mapped rules: ${removed.join(", ")}. Review scripts/component-map.ts before updating componentRules.`,
    );
  const hash = fingerprint(css);
  const previous = current.styleHashes[name];
  const { profile, reviewHash } = await compileProfile(css);
  if (hash !== previous) {
    const pinned = await Bun.file(
      `tests/fixtures/shadcn/style-${name}.css`,
    ).text();
    if (
      fingerprint(pinned) !== previous ||
      (await compileProfile(pinned)).reviewHash !== reviewHash
    )
      throw new Error(
        `${name} changed outside the generated profile. Review ${path} and src/adapter.ts before updating styleHashes.${name} to ${hash}. No theme data has been changed.`,
      );
  }
  profiles[name] = profile;
  styleHashes[name] = hash;
  componentStyles[name] = await compileComponents(css);
}
const registry = constant(themesText, "THEMES") as {
  name: string;
  title: string;
  cssVars: { light: Record<string, string>; dark: Record<string, string> };
}[];
const palettes = Object.fromEntries(
  registry.map((t) => [
    t.name,
    { title: t.title, light: t.cssVars.light, dark: t.cssVars.dark },
  ]),
);
const themeNames = Object.keys(palettes);
const bases = baseColorsText.match(/(\[[\s\S]*?\])\.includes\(/);
if (!bases) throw new Error("Base color registry format changed");
const baseColorNames = JSON5.parse(bases[1]) as string[];
for (const base of baseColorNames)
  if (!palettes[base]) throw new Error(`Missing base palette: ${base}`);
const accentNames = themeNames.filter((name) => !baseColorNames.includes(name));
const radiusOptions = constant(configText, "RADII");
const defaultRadius = constant(configText, "DEFAULT_RADIUS_VALUE");
const { style: defaultStyle } = constant(configText, "DEFAULT_CONFIG") as {
  style: string;
};
if (!Object.hasOwn(profiles, defaultStyle))
  throw new Error(`Unsupported shadcn default style: ${defaultStyle}`);
// The wire format keeps historical entries and has its own order.
const preset = {
  bases: constant(presetSource, "PRESET_BASES"),
  styles: constant(presetSource, "PRESET_STYLES"),
  baseColors: constant(presetSource, "PRESET_BASE_COLORS"),
  themes: constant(presetSource, "PRESET_THEMES"),
  radii: constant(presetSource, "PRESET_RADII"),
  menuAccents: constant(presetSource, "PRESET_MENU_ACCENTS"),
  menuColors: constant(presetSource, "PRESET_MENU_COLORS"),
};
const result = {
  schemaVersion: current.schemaVersion,
  sourceCommit: ref,
  defaultStyle,
  preset,
  themeNames,
  baseColorNames,
  accentNames,
  palettes,
  radiusOptions,
  defaultRadius,
  radiusScale: current.radiusScale,
  chartTokenNames: current.chartTokenNames,
  styleHashes,
  presetFormatHash,
  componentRules,
};
await Bun.write("src/data/themes.json", `${JSON.stringify(result, null, 2)}\n`);
await Bun.write(
  "src/data/profiles.json",
  `${JSON.stringify(profiles, null, 2)}\n`,
);
await Bun.write("src/data/shadcn-license.txt", license);
for (const [name, css] of Object.entries(referenceStyles))
  await Bun.write(`tests/fixtures/shadcn/style-${name}.css`, css);
await Bun.write("tests/fixtures/shadcn/preview-02.txt", previewSource);
await Bun.write("tests/fixtures/shadcn/preview.txt", compositionSource);
await Bun.write("tests/fixtures/shadcn/button.txt", buttonSource);
await Bun.write(
  "src/data/component-styles.json",
  `${JSON.stringify(componentStyles)}\n`,
);
console.log(
  `Synced ${themeNames.length} palettes at ${ref}; ${Object.keys(styleHashes).length} style profiles match reviewed component rules.`,
);
