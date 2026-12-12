import { createHash } from "node:crypto";
import { compile } from "@tailwindcss/node";
import { transformStyleAttribute } from "lightningcss";
import data from "../src/data/themes.json";
import { TOKEN_VARIABLES, token } from "../src/tokens";

const theme = await Bun.file(
  Bun.resolveSync("tailwindcss/theme.css", import.meta.dir),
).text();
const shadows = new Map(
  [...theme.matchAll(/--(shadow-[\w-]+):\s*([^;]+);/g)].map((m) => [
    m[1],
    m[2],
  ]),
);
const buttonSizes = ["xs", "sm", "default", "lg"] as const;
const parts = [
  "button",
  ...buttonSizes.map((size) => `button-size-${size}`),
  "input",
  "textarea",
  "select-trigger",
  "card",
  "card-header",
  "card-title",
  "card-description",
  "badge",
  "checkbox",
  "radio-group-item",
  "switch",
  "switch-thumb",
  "tabs-list",
  "tabs-trigger",
  "tabs-content",
  "label",
  "field",
  "field-description",
  "field-error",
  "dropdown-menu-content",
  "dropdown-menu-item",
  "dropdown-menu-label",
  "progress",
];

// Variants and spacing owned by a parent (such as --card-spacing) are handled below.
const layout =
  /^(?!.*:)(?!.*-\(--)(?:(?:size|h|w|min-[hw]|gap|p[xytrbl]?|rounded|tracking|leading)-|text-(?:xs|sm|base|lg|xl|\[[\d.]+rem\])(?:\/\w+)?$|font-(?:medium|semibold|bold|normal)$|uppercase$|normal-case$|resize-none$)/;
const tracked =
  /\.cn-((?:button|input|textarea|select|card|badge|checkbox|switch|tabs|label|field|dropdown-menu|separator|radio-group|progress)[-\w]*)\s*\{([^{}]*)\}/g;

export function fingerprint(source: string) {
  const blocks = source.match(tracked);
  if (!blocks?.length) throw new Error("No supported component rules found");
  return createHash("sha256")
    .update(blocks.map((s) => s.replace(/\s+/g, " ").trim()).join("\n"))
    .digest("hex");
}

async function declarations(groups: Record<string, string[]>) {
  const radii = Object.keys(data.radiusScale)
    .map((r) => `--radius-${r}:var(--ad-radius-${r});`)
    .join("");
  const blocks = Object.entries(groups).map(([name, utilities]) => {
    const body = utilities
      .map((u) => (u === "rounded-full" ? "rounded-[9999px]" : u))
      .join(" ")
      .replaceAll("var(--radius-", "var(--ad-radius-");
    return body ? `.profile-${name}{@apply ${body};}` : "";
  });
  const compiler = await compile(
    `@import "tailwindcss/theme.css" theme(inline);@theme inline{${radii}}\n${blocks.join("\n")}`,
    { base: process.cwd(), onDependency: () => {} },
  );
  const rules: Record<string, string> = {};
  for (const match of compiler
    .build([])
    .matchAll(/\.profile-([\w-]+)\s*\{([^{}]+)\}/g)) {
    // Keep the final declaration for overrides such as text-sm leading-none.
    const props = new Map<string, string>();
    for (const [, property, value] of match[2].matchAll(
      /^\s*([a-z][\w-]*):\s*([^;]+);/gm,
    )) {
      props.set(
        property,
        value.replace(
          /var\(--tw-leading, calc\(([\d.]+) \/ [\d.]+\)\)/,
          "$1rem",
        ),
      );
    }
    const css = Array.from(props, ([key, value]) => `${key}:${value};`).join(
      "",
    );
    const result = transformStyleAttribute({
      code: Buffer.from(css),
      minify: true,
    });
    rules[match[1]] = `${result.code.toString()};`;
  }
  return rules;
}

export async function compileProfile(source: string) {
  const slots: Record<string, string[]> = {};
  for (const [, name, body] of source.matchAll(tracked)) {
    if (slots[name]) throw new Error(`Duplicate style rule for .cn-${name}`);
    const apply = /^\s*@apply\s+([^;]+);\s*$/.exec(body);
    if (apply) slots[name] = apply[1].trim().split(/\s+/);
  }
  const groups: Record<string, string[]> = {};
  // Preserve unhandled utilities in the review check, including unknown variants.
  const consumed = new Map(
    Object.keys(slots).map((name) => [name, new Set<string>()]),
  );
  function take(name: string, pattern: RegExp) {
    const utilities = slots[name];
    if (!utilities) throw new Error(`Missing @apply for .cn-${name}`);
    const matches = utilities.filter((u) => pattern.test(u));
    for (const u of matches) consumed.get(name)?.add(u);
    return matches;
  }
  const variant = (name: string, pattern: RegExp) =>
    take(name, pattern).map((u) =>
      u.slice(u.lastIndexOf(":") + 1).replace(/!$/, ""),
    );
  for (const name of parts)
    groups[name] = take(name, name.startsWith("switch") ? /^rounded-/ : layout);
  const svgSize = /^\[&[^\]]*svg.*\]:size-/;
  groups["badge-icon"] = variant("badge", svgSize);
  groups["button-icon"] = variant("button", svgSize);
  for (const size of buttonSizes) {
    const name = `button-size-${size}`;
    groups[`icon-${size}`] = variant(name, svgSize);
    groups[`padding-${size}`] = variant(
      name,
      /^has-data-\[icon=inline-(?:start|end)\]:p[lr]-/,
    );
  }
  for (const size of ["default", "sm"]) {
    const sizePrefix = `data-\\[size=${size}\\]`;
    groups[`select-${size}`] = variant(
      "select-trigger",
      new RegExp(`^${sizePrefix}:(?:h|rounded)-`),
    );
    groups[`toggle-${size}`] = variant(
      "switch",
      new RegExp(`^${sizePrefix}:[hw]-`),
    );
    groups[`thumb-${size}`] = variant(
      "switch-thumb",
      new RegExp(`^group-${sizePrefix}/switch:(?:size|[hw])-`),
    );
  }
  groups["toggle-border"] = take("switch", /^border(?:-\d+)?$/);
  const offsets = variant(
    "switch-thumb",
    /^(?:group-data-\[size=(?:default|sm)\]\/switch:)?data-unchecked:translate-x-[\d.]+$/,
  );
  if (new Set(offsets).size !== 1)
    throw new Error("Expected one common switch thumb offset");
  groups["thumb-offset"] = [offsets[0].replace("translate-x-", "pl-")];
  groups["tabs-height"] = variant(
    "tabs-list",
    /^group-data-horizontal\/tabs:h-/,
  );
  groups["small-title"] = variant(
    "card-title",
    /^group-data-\[size=sm\]\/card:text-(?:xs|sm|base|lg)$/,
  );
  groups["radio-label"] = variant(
    "label",
    /^peer-data-\[slot=radio\]:text-(?:xs|sm|base|lg)$/,
  );
  groups["input-md"] = variant("input", /^md:text-(?:xs|sm|base)/);
  groups["textarea-md"] = variant("textarea", /^md:text-(?:xs|sm|base)/);
  for (const [key, prefix] of [
    ["card-space", ""],
    ["card-space-sm", "data-[size=sm]:"],
  ]) {
    const spacing = slots.card.find((u) =>
      u.startsWith(`${prefix}[--card-spacing:`),
    );
    const value = spacing?.match(/--spacing\(([\d.]+)\)/)?.[1];
    if (!spacing || !value) throw new Error(`Missing ${key}`);
    consumed.get("card")?.add(spacing);
    groups[key] = [`p-${value}`];
  }
  const css = await declarations(groups);
  function prop(name: string, property: string) {
    const value = new RegExp(`(?:^|;)${property}:([^;]+)`).exec(css[name])?.[1];
    if (!value) throw new Error(`Missing ${property} in ${name}`);
    return value;
  }
  function toggleSize(size: string) {
    return {
      h: prop(`toggle-${size}`, "height"),
      w: prop(`toggle-${size}`, "width"),
      th: prop(`thumb-${size}`, "height"),
      tw: prop(`thumb-${size}`, "width"),
    };
  }
  const buttonHeights: Record<string, string> = {};
  const buttonIcons: Record<string, string> = {};
  const buttonIconPadding: Record<string, { start: string; end: string }> = {};
  for (const size of buttonSizes) {
    buttonHeights[size] = prop(`button-size-${size}`, "height");
    buttonIcons[size] = prop(
      css[`icon-${size}`] ? `icon-${size}` : "button-icon",
      "width",
    );
    buttonIconPadding[size] = {
      start: prop(`padding-${size}`, "padding-left"),
      end: prop(`padding-${size}`, "padding-right"),
    };
  }
  function number(name: string, pattern: RegExp) {
    const match = take(name, pattern)[0]?.match(pattern);
    if (!match) throw new Error(`Missing ${pattern} in .cn-${name}`);
    return Number(match[1]);
  }
  function paint(
    name: string,
    prefix: string,
    fallback = "transparent",
    lightState?: string,
  ) {
    const read = (key: string, initial: string) => {
      const pattern = new RegExp(`^${key}([a-z-]+)(?:/(\\d+))?$`);
      const utility = slots[name].find(
        (u) => pattern.test(u) && !u.startsWith("border-b-"),
      );
      if (!utility) return initial;
      const [, role, alpha] = utility.match(pattern) ?? [];
      if (role !== "transparent" && !Object.hasOwn(TOKEN_VARIABLES, role))
        throw new Error(`Unmapped style color: ${utility}`);
      consumed.get(name)?.add(utility);
      if (role === "transparent") return role;
      return alpha
        ? `color-mix(in oklab,${token(role)} ${alpha}%,transparent)`
        : token(role);
    };
    const base = read(prefix, fallback);
    const light = lightState ? read(lightState, base) : base;
    const dark = read(`dark:${prefix}`, light);
    return light === dark ? light : `light-dark(${light},${dark})`;
  }

  function controlRings(name: string) {
    const focus = number(name, /^focus-visible:ring-\[?(\d+)(?:px\])?$/);
    const invalid = number(name, /^aria-invalid:ring-\[?(\d+)(?:px\])?$/);
    return {
      focus: `0 0 0 ${focus}px ${paint(name, "focus-visible:ring-")}`,
      invalid: `0 0 0 ${invalid}px ${paint(name, "aria-invalid:ring-")}`,
      // Tailwind's data-state border wins over aria-invalid until the dark variant applies.
      border: paint(
        name,
        "aria-invalid:border-",
        "transparent",
        name === "switch" ? "data-unchecked:border-" : undefined,
      ),
    };
  }
  function shadow(name: string, pattern = /^shadow-[\w-]+$/) {
    const key = variant(name, pattern)[0];
    if (!key || key === "shadow-none") return "0 0 #0000";
    const value = shadows.get(key);
    if (!value) throw new Error(`Unknown Tailwind shadow: ${key}`);
    return value;
  }
  const outline = "button-variant-outline";
  const underlined = slots.input.includes("border-b-input");
  const cardRing = number("card", /^ring-foreground\/(\d+)$/) / 100;
  const rules = Object.fromEntries(
    [
      ...parts,
      "small-title",
      "radio-label",
      "input-md",
      "textarea-md",
      "badge-icon",
      "select-default",
      "select-sm",
    ]
      .filter((key) => css[key] && !["switch", "switch-thumb"].includes(key))
      .map((key) => [key, css[key]]),
  );
  const profile = {
    rules,
    buttonHeights,
    buttonIcons,
    buttonIconPadding,
    cardSpace: prop("card-space", "padding"),
    cardSmallSpace: prop("card-space-sm", "padding"),
    cardFooterFill: paint("card-footer", "bg-"),
    cardFooterBorder: slots["card-footer"].includes("border-t"),
    cardFooterInset: slots.card.includes("has-data-[slot=card-footer]:pb-0"),
    cardRing,
    cardDarkRing: slots.card.find((u) => u.startsWith("dark:ring-foreground/"))
      ? number("card", /^dark:ring-foreground\/(\d+)$/) / 100
      : cardRing,
    cardShadow: shadow("card"),
    popoverShadow: shadow("dropdown-menu-content"),
    fieldShadow: shadow("input"),
    outlineShadow: shadow("button-variant-outline"),
    outlineBg: paint(outline, "bg-"),
    outlineBorder: paint(outline, "border-"),
    outlineHover: paint(outline, "hover:bg-"),
    fixedRadius: !Object.values(css).some((body) =>
      body.includes("var(--ad-radius-"),
    ),
    buttonRings: controlRings("button"),
    fieldRings: underlined ? null : controlRings("input"),
    checkboxRings: controlRings("checkbox"),
    radioRings: controlRings("radio-group-item"),
    toggleRings: controlRings("switch"),
    toggleCheckedInvalidBorder: paint(
      "switch",
      "aria-invalid:border-",
      "transparent",
      "data-checked:border-",
    ),
    fieldBg: paint("input", "bg-"),
    fieldBorder: paint("input", "border-"),
    inputDisabledFill: paint("input", "disabled:bg-", ""),
    selectHover: paint(
      "select-trigger",
      "hover:bg-",
      paint("select-trigger", "bg-"),
    ),
    tabsHeight: prop("tabs-height", "height"),
    tabActiveShadow: shadow(
      "tabs-trigger",
      /^group-data-\[variant=default\]\/tabs-list:data-active:shadow-[\w-]+$/,
    ),
    checkboxShadow: shadow("checkbox"),
    checkboxBg: paint("checkbox", "bg-"),
    checkboxBorder: paint("checkbox", "border-"),
    radioOutline: slots["radio-group-item"].includes(
      "data-checked:border-foreground",
    ),
    textBadge: slots.badge.includes("bg-transparent"),
    toggleBorder: prop("toggle-border", "border-width"),
    toggleRadius: prop("switch", "border-radius"),
    thumbRadius: css["switch-thumb"]
      ? prop("switch-thumb", "border-radius")
      : "0",
    toggleShadow: shadow("switch"),
    thumbShadow: shadow("switch-thumb"),
    toggleBg: paint("switch", "data-unchecked:bg-"),
    toggleBorderColor: paint("switch", "data-unchecked:border-"),
    toggleCheckedBorder: paint("switch", "data-checked:border-"),
    toggleSize: { default: toggleSize("default"), sm: toggleSize("sm") },
    // The offset is subtracted from a length inside calc().
    thumbOffset: prop("thumb-offset", "padding-left").replace(/^0$/, "0px"),
  };
  const review = source.replace(tracked, (block, name: string) => {
    const used = consumed.get(name);
    if (!used?.size) return block;
    return `.cn-${name}{@apply ${slots[name].filter((u) => !used.has(u)).join(" ")};}`;
  });
  return { profile, reviewHash: fingerprint(review) };
}
