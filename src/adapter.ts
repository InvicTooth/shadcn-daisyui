import { devDependencies } from "../package.json";
import profiles from "./data/profiles.json";
import data from "./data/themes.json";

type Profile = (typeof profiles)[keyof typeof profiles];
const PROFILES: Record<string, Profile> = profiles;
const ZERO = "0 0 #0000";
const SHADOW: Record<string, string> = {
  none: ZERO,
  xs: "0 1px 2px 0 rgb(0 0 0 / .05)",
  sm: "0 1px 3px 0 rgb(0 0 0 / .1),0 1px 2px -1px rgb(0 0 0 / .1)",
  md: "0 4px 6px -1px rgb(0 0 0 / .1),0 2px 4px -2px rgb(0 0 0 / .1)",
  lg: "0 10px 15px -3px rgb(0 0 0 / .1),0 4px 6px -4px rgb(0 0 0 / .1)",
  "2xl": "0 25px 50px -12px rgb(0 0 0 / .25)",
};
const c = (name: string) => `var(--sc-${name})`;
const mix = (name: string, alpha: number) =>
  `color-mix(in oklab,${c(name)} ${alpha * 100}%,transparent)`;
const ld = (light: string, dark: string) =>
  light === dark ? light : `light-dark(${light},${dark})`;
const focusSelector = ":is(:focus,:focus-visible,:focus-within)";

function buildCSS(style = "nova", scope = ":root") {
  const key = String(style)
    .replace(/^(base|radix|aria|style)-/, "")
    .toLowerCase();
  const p = PROFILES[key] || PROFILES.nova;
  const S = String(scope || ":root").trim();
  const rules: string[] = [];
  const add = (selectors: string | string[], body: string) => {
    if (!body) return;
    const list = Array.isArray(selectors) ? selectors : [selectors];
    rules.push(
      `${list.map((x) => (x ? `${S} ${x}` : S)).join(",\n")}{${body}}`,
    );
  };
  const geometry = (name: string) =>
    (p.rules as Record<string, string>)[name] || "";
  const ring = (width = p.focusWidth, alpha = p.focusAlpha) =>
    `0 0 0 ${width}px ${mix("ring", alpha)}`;
  const fieldShadow = p.fieldShadow ? SHADOW.xs : ZERO;
  const invalidRing = `0 0 0 ${p.focusWidth}px ${ld(mix("destructive", 0.2), mix("destructive", 0.4))}`;
  const fieldBg =
    p.fieldBg === "auto"
      ? ld("transparent", mix("input", 0.3))
      : p.fieldBg === "transparent"
        ? "transparent"
        : mix("input", p.fieldBg as number);
  const fieldBorder = p.filled || p.underlined ? "transparent" : c("input");
  const outlineBg = ["luma", "rhea"].includes(key)
    ? ld(c("background"), "transparent")
    : key === "maia"
      ? mix("input", 0.3)
      : key === "mira"
        ? ld("transparent", mix("input", 0.3))
        : key === "sera"
          ? "transparent"
          : ld(c("background"), mix("input", 0.3));
  const outlineHover = ["maia", "mira"].includes(key)
    ? mix("input", 0.5)
    : ["luma", "rhea", "sera"].includes(key)
      ? ld(c("muted"), mix("input", 0.3))
      : ld(c("muted"), mix("input", 0.5));
  const outlineBorder = ["maia", "mira", "luma", "rhea", "sera"].includes(key)
    ? c("border")
    : ld(c("border"), c("input"));

  rules.push(
    `/* shadcn/create ${key} style, adapted to daisyUI ${devDependencies.daisyui}.\n * ${p.source}\n * Load after daisyUI. Theme values live in --sc-*; no React required. */`,
  );
  add(
    "",
    `${Object.entries(data.radiusScale)
      .map(
        ([name, scale]) =>
          `--ad-radius-${name}:calc(var(--sc-radius,${data.defaultRadius}) * ${scale});`,
      )
      .join("")}color:${c("foreground")};`,
  );
  add(
    ":is(.btn,.input,.textarea,.select,.card,.badge,.checkbox,.radio,.toggle,.tabs,.tab,.menu)",
    "box-sizing:border-box;",
  );

  /* Buttons: source primary/80 hover, flat surfaces, source-specific density. */
  add(
    ".btn",
    `--ad-btn-bg:${c("primary")};--ad-btn-fg:${c("primary-foreground")};--ad-btn-bd:transparent;--ad-btn-hover:${mix("primary", 0.8)};--ad-btn-hover-fg:var(--ad-btn-fg);--ad-btn-shadow:${ZERO};--ad-button-height:${p.buttonHeights.default};--ad-button-icon:${p.buttonIcons.default};display:inline-flex;position:relative;align-items:center;justify-content:center;flex-shrink:0;white-space:nowrap;cursor:pointer;user-select:none;text-decoration:none;text-shadow:none;outline:none;outline-offset:0;min-height:0;min-width:0;width:auto;padding-block:0;border:1px solid var(--ad-btn-bd);background-color:var(--ad-btn-bg);background-image:none;color:var(--ad-btn-fg);box-shadow:var(--ad-btn-shadow);line-height:1.25rem;transition:color .15s,background-color .15s,border-color .15s,box-shadow .15s,translate .15s;translate:none;${geometry("button")}${geometry("button-size-default")}`,
  );
  add(
    ".btn.btn-secondary",
    `--ad-btn-bg:${c("secondary")};--ad-btn-fg:${c("secondary-foreground")};--ad-btn-hover:color-mix(in oklch,${c("secondary")},${c("foreground")} 5%);`,
  );
  add(
    ".btn.btn-accent",
    `--ad-btn-bg:${c("accent")};--ad-btn-fg:${c("accent-foreground")};--ad-btn-hover:${mix("accent", 0.8)};`,
  );
  /* daisyUI-only semantic variants remain available alongside shadcn variants. */
  for (const semantic of ["neutral", "info", "success", "warning"]) {
    add(
      `.btn.btn-${semantic}`,
      `--ad-btn-bg:var(--color-${semantic});--ad-btn-fg:var(--color-${semantic}-content);--ad-btn-hover:color-mix(in oklab,var(--color-${semantic}) 80%,transparent);`,
    );
  }
  add(
    [".btn.btn-outline", ".btn.btn-dash"],
    `--ad-btn-bg:${outlineBg};--ad-btn-bd:${outlineBorder};--ad-btn-fg:${c("foreground")};--ad-btn-hover:${outlineHover};--ad-btn-shadow:${p.outlineShadow ? SHADOW.xs : ZERO};`,
  );
  add(".btn.btn-dash", "border-style:dashed;");
  add(
    ".btn.btn-ghost",
    `--ad-btn-bg:transparent;--ad-btn-bd:transparent;--ad-btn-fg:${c("foreground")};--ad-btn-hover:${ld(c("muted"), mix("muted", 0.5))};`,
  );
  add(
    [".btn.btn-error", '.btn[data-variant="destructive"]'],
    `--ad-btn-bg:${ld(mix("destructive", 0.1), mix("destructive", 0.2))};--ad-btn-bd:transparent;--ad-btn-fg:${c("destructive")};--ad-btn-hover:${ld(mix("destructive", 0.2), mix("destructive", 0.3))};`,
  );
  add(
    ".btn.btn-link",
    `--ad-btn-bg:transparent;--ad-btn-bd:transparent;--ad-btn-fg:${c("primary")};--ad-btn-hover:transparent;text-underline-offset:4px;`,
  );
  for (const semantic of ["neutral", "info", "success", "warning"]) {
    add(
      `.btn.btn-${semantic}:is(.btn-outline,.btn-dash)`,
      `--ad-btn-bg:transparent;--ad-btn-bd:var(--color-${semantic});--ad-btn-fg:var(--color-${semantic});--ad-btn-hover:var(--color-${semantic});--ad-btn-hover-fg:var(--color-${semantic}-content);`,
    );
  }
  add(
    ".btn.btn-soft",
    "--ad-btn-bg:color-mix(in oklab,var(--btn-color,var(--color-base-content)) 8%,var(--color-base-100));--ad-btn-fg:var(--btn-color,var(--color-base-content));--ad-btn-hover:color-mix(in oklab,var(--btn-color,var(--color-base-content)) 15%,var(--color-base-100));",
  );
  add(
    '.btn:not(:disabled):not([aria-disabled="true"]):hover',
    "background-color:var(--ad-btn-hover);color:var(--ad-btn-hover-fg);border-color:var(--ad-btn-bd);box-shadow:var(--ad-btn-shadow);",
  );
  add(".btn.btn-link:hover", "text-decoration:underline;");
  add(".btn:not(:disabled):not([aria-haspopup]):active", "translate:0 1px;");
  add(
    '.btn:is(.btn-outline,.btn-ghost)[aria-expanded="true"]',
    `background-color:${c("muted")};color:${c("foreground")};`,
  );
  add(
    '.btn.btn-secondary[aria-expanded="true"]',
    `background-color:${c("secondary")};color:${c("secondary-foreground")};`,
  );
  add(
    ".btn:focus-visible",
    `outline:none;border-color:${c("ring")};box-shadow:${ring()},var(--ad-btn-shadow);`,
  );
  add(
    [
      ".btn.btn-error:focus-visible",
      '.btn[data-variant="destructive"]:focus-visible',
    ],
    `border-color:${mix("destructive", 0.4)};box-shadow:${invalidRing};`,
  );
  add(
    '.btn[aria-invalid="true"]',
    `border-color:${ld(c("destructive"), mix("destructive", 0.5))};box-shadow:${invalidRing};`,
  );
  add(
    '.btn:is(:disabled,[disabled],[aria-disabled="true"],.btn-disabled)',
    "opacity:.5;pointer-events:none;cursor:not-allowed;color:var(--ad-btn-fg);background-color:var(--ad-btn-bg);border-color:var(--ad-btn-bd);background-image:none;box-shadow:var(--ad-btn-shadow);translate:none;",
  );
  add(
    '.btn svg:not([class*="size-"])',
    "width:var(--ad-button-icon);height:var(--ad-button-icon);flex-shrink:0;pointer-events:none;",
  );
  add(
    ".btn",
    `--ad-icon-start-pad:${p.buttonIconPadding.default.start};--ad-icon-end-pad:${p.buttonIconPadding.default.end};`,
  );
  for (const [size, cls] of [
    ["xs", "xs"],
    ["sm", "sm"],
    ["default", "md"],
    ["lg", "lg"],
  ]) {
    add(
      `.btn.btn-${cls}`,
      `${geometry(`button-size-${size}`)}--ad-button-height:${(p.buttonHeights as Record<string, string>)[size]};--ad-button-icon:${(p.buttonIcons as Record<string, string>)[size]};--ad-icon-start-pad:${(p.buttonIconPadding as Record<string, { start: string; end: string }>)[size].start};--ad-icon-end-pad:${(p.buttonIconPadding as Record<string, { start: string; end: string }>)[size].end};`,
    );
  }
  /* xl has no shadcn counterpart: extend lg by one 4px spacing step. */
  add(
    ".btn.btn-xl",
    `${geometry("button-size-lg")}height:calc(${p.buttonHeights.lg} + .25rem);--ad-button-height:calc(${p.buttonHeights.lg} + .25rem);--ad-button-icon:${p.buttonIcons.lg};--ad-icon-start-pad:${p.buttonIconPadding.lg.start};--ad-icon-end-pad:${p.buttonIconPadding.lg.end};`,
  );
  add(
    '.btn:has([data-icon="inline-start"])',
    "padding-inline-start:var(--ad-icon-start-pad);",
  );
  add(
    '.btn:has([data-icon="inline-end"])',
    "padding-inline-end:var(--ad-icon-end-pad);",
  );
  add(
    ".btn:is(.btn-square,.btn-circle)",
    "width:var(--ad-button-height);height:var(--ad-button-height);padding:0;",
  );
  add(".btn.btn-circle", "border-radius:9999px;");
  add([".btn.btn-block", ".btn.w-full"], "width:100%;");
  add(".btn.btn-wide", "width:100%;max-width:16rem;");
  add(
    ".join > .btn:not(:first-child)",
    "border-start-start-radius:0;border-end-start-radius:0;",
  );
  add(
    ".join > .btn:not(:last-child)",
    "border-start-end-radius:0;border-end-end-radius:0;",
  );

  /* Inputs: independent input/border/ring roles; no foreground/20 fallback. */
  add(
    [".input", ".textarea", ".select"],
    `--input-color:${c("input")};--ad-field-shadow:${fieldShadow};outline:none;outline-offset:0;min-width:0;max-width:100%;min-height:0;width:100%;appearance:none;font-weight:400;text-transform:none;letter-spacing:normal;border:1px solid ${fieldBorder};background-color:${fieldBg};color:${c("foreground")};box-shadow:var(--ad-field-shadow);transition:color .15s,border-color .15s,box-shadow .15s,background-color .15s;`,
  );
  add(
    ".input",
    `display:inline-flex;align-items:center;gap:.5rem;${geometry("input")}`,
  );
  add(
    ".textarea",
    `display:block;min-height:4rem;field-sizing:content;line-height:1.5;${geometry("textarea")}`,
  );
  add(
    ".select",
    `display:inline-flex;align-items:center;justify-content:space-between;white-space:nowrap;${geometry("select-trigger")}height:${p.selectHeight};padding-right:2rem;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='gray' stroke-width='1.5'%3E%3Cpath d='m5 6 3-3 3 3M5 10l3 3 3-3'/%3E%3C/svg%3E");background-position:right .5rem center;background-repeat:no-repeat;background-size:1rem 1rem;`,
  );
  add(
    [".select.select-sm", '.select[data-size="sm"]'],
    `height:${p.selectSmallHeight};`,
  );
  add([".input.input-sm"], `height:${p.buttonHeights.sm};`);
  add([".input.input-xs"], `height:${p.buttonHeights.xs};font-size:.75rem;`);
  add([".input.input-lg"], `height:${p.buttonHeights.lg};`);
  add(
    ".input > input",
    "width:100%;height:100%;min-width:0;border:0;outline:none;background:transparent;font:inherit;color:inherit;box-shadow:none;",
  );
  add(
    [
      ".input::placeholder",
      ".input input::placeholder",
      ".textarea::placeholder",
      ".select:invalid",
    ],
    `color:${c("muted-foreground")};opacity:1;`,
  );
  add(
    [".input > input:focus", ".input > input:focus-visible"],
    "outline:none;box-shadow:none;",
  );
  if (p.underlined) {
    add(
      [".input", ".textarea", ".select"],
      `border-radius:0;border-bottom-color:${c("input")};box-shadow:none;`,
    );
    add(
      [
        `.input${focusSelector}`,
        `.textarea${focusSelector}`,
        `.select${focusSelector}`,
      ],
      `outline:none;border-color:transparent;border-bottom-color:${c("ring")};box-shadow:none;`,
    );
  } else {
    add(
      [
        `.input${focusSelector}`,
        `.textarea${focusSelector}`,
        `.select${focusSelector}`,
      ],
      `--input-color:${c("ring")};outline:none;outline-offset:0;border-color:${c("ring")};box-shadow:${ring()},var(--ad-field-shadow);`,
    );
  }
  add(
    [
      ".input:is(:disabled,[disabled])",
      ".input:has(>input:disabled)",
      ".textarea:disabled",
      ".select:disabled",
    ],
    `opacity:.5;cursor:not-allowed;pointer-events:none;${p.inputDisabledFill ? `background-color:${ld(mix("input", 0.5), mix("input", 0.8))};` : ""}`,
  );
  if (!p.underlined && !p.filled && p.fieldBg !== "transparent")
    add(
      ".select:not(:disabled):hover",
      `background-color:${ld(p.fieldBg === "auto" ? "transparent" : mix("input", p.fieldBg as number), mix("input", 0.5))};`,
    );
  const invalidControls = [
    '.input[aria-invalid="true"]',
    '.textarea[aria-invalid="true"]',
    '.select[aria-invalid="true"]',
    ".input.input-error",
    ".textarea.textarea-error",
    ".select.select-error",
  ];
  add(
    invalidControls,
    p.underlined
      ? `border-bottom-color:${ld(c("destructive"), mix("destructive", 0.5))};`
      : `border-color:${ld(c("destructive"), mix("destructive", 0.5))};box-shadow:${invalidRing},var(--ad-field-shadow);`,
  );
  if (!["lyra", "mira"].includes(key))
    rules.push(
      `@media(min-width:48rem){${S} .input,${S} .textarea{font-size:.875rem;line-height:1.25rem;}}`,
    );

  /* Cards use sibling header/body/footer, retaining .card and .card-body. */
  const cardRing = ld(
    mix("foreground", p.cardRing),
    mix("foreground", p.cardDarkRing),
  );
  add(
    ".card",
    `--ad-card-space:${p.cardSpace};display:flex;flex-direction:column;gap:var(--ad-card-space);padding:var(--ad-card-space) 0;overflow:hidden;border:0;border-radius:0;background-color:${c("card")};color:${c("card-foreground")};box-shadow:0 0 0 1px ${cardRing},${SHADOW[p.cardShadow]};${geometry("card")}`,
  );
  add('.card[data-size="sm"]', `--ad-card-space:${p.cardSmallSpace};`);
  add(
    [".card-header", '.card > [data-slot="card-header"]'],
    `display:grid;align-items:start;grid-auto-rows:min-content;padding:0 var(--ad-card-space);${geometry("card-header")}`,
  );
  add(
    [".card-body", ".card-content", '.card > [data-slot="card-content"]'],
    "display:flex;flex-direction:column;flex:1 1 auto;gap:1rem;padding:0 var(--ad-card-space);font-size:inherit;",
  );
  add(".card-title", `display:block;margin:0;${geometry("card-title")}`);
  add(
    ".card-description",
    `margin:0;color:${c("muted-foreground")};${geometry("card-description")}`,
  );
  if (p.smallTitle)
    add(
      '.card[data-size="sm"] .card-title',
      "font-size:.875rem;line-height:1.25rem;",
    );
  add(
    [".card-footer", '.card > [data-slot="card-footer"]'],
    `display:flex;align-items:center;gap:.5rem;padding:0 var(--ad-card-space);border:0;border-color:${c("border")};${p.cardFooterBorder ? "border-top:1px solid var(--sc-border);padding:var(--ad-card-space);" : ""}${p.cardFooterFill ? `background:${mix("muted", 0.5)};` : ""}`,
  );
  if (p.cardFooterInset)
    add(
      [".card:has(>.card-footer)", '.card:has(>[data-slot="card-footer"])'],
      "padding-bottom:0;",
    );
  add(
    [".card-header.border-b", ".card-footer.border-t"],
    "border-color:var(--sc-border);",
  );
  add(
    ".card-header.border-b",
    "border-bottom-width:1px;padding-bottom:var(--ad-card-space);",
  );
  add(
    ".card-footer.border-t",
    "border-top-width:1px;padding-top:var(--ad-card-space);",
  );

  /* Badges preserve the source's soft destructive variant. */
  add(
    ".badge",
    `display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;width:fit-content;white-space:nowrap;min-height:0;line-height:1rem;border:1px solid transparent;background-image:none;box-shadow:none;background:${c("primary")};color:${c("primary-foreground")};${geometry("badge")}`,
  );
  add(
    ".badge.badge-secondary",
    `background:${c("secondary")};color:${c("secondary-foreground")};`,
  );
  add(
    ".badge.badge-accent",
    `background:${c("accent")};color:${c("accent-foreground")};`,
  );
  add(
    ".badge.badge-outline",
    `background:transparent;border-color:${c("border")};color:${c("foreground")};`,
  );
  add(".badge.badge-ghost", `background:transparent;color:${c("foreground")};`);
  add(
    [".badge.badge-error", '.badge[data-variant="destructive"]'],
    `background:${ld(mix("destructive", 0.1), mix("destructive", 0.2))};color:${c("destructive")};`,
  );
  add(
    ".badge > svg",
    `width:${key === "mira" ? ".625rem" : ".75rem"};height:${key === "mira" ? ".625rem" : ".75rem"};`,
  );
  if (key === "sera") {
    add(
      ".badge",
      `height:auto;line-height:1.5;background:transparent;color:${c("foreground")};border:0;`,
    );
    add(
      [".badge.badge-secondary", ".badge.badge-ghost"],
      `background:transparent;color:${c("muted-foreground")};`,
    );
    add(
      ".badge.badge-outline",
      `background:transparent;color:${c("foreground")};border:0;`,
    );
    add(
      [".badge.badge-error", '.badge[data-variant="destructive"]'],
      `background:transparent;color:${c("destructive")};`,
    );
  }

  /* Native checkbox/radio and toggle with source-dimension indicator geometry. */
  const checkBg =
    p.checkboxBg === "auto"
      ? ld("transparent", mix("input", 0.3))
      : p.checkboxBg === "transparent"
        ? "transparent"
        : mix("input", p.checkboxBg as number);
  add(
    [".checkbox", ".radio"],
    `position:relative;display:inline-grid;place-items:center;flex-shrink:0;vertical-align:middle;appearance:none;padding:0;cursor:pointer;outline:none;outline-offset:0;border:1px solid ${p.filled ? "transparent" : c("input")};background-color:${checkBg};background-image:none;color:${c("primary-foreground")};box-shadow:${p.checkboxShadow ? SHADOW.xs : ZERO};transition:background-color .15s,border-color .15s,box-shadow .15s;`,
  );
  add(
    ".checkbox",
    `${geometry("checkbox")}box-shadow:${p.checkboxShadow ? SHADOW.xs : ZERO};`,
  );
  add(".radio", `${geometry("radio-group-item")}box-shadow:${ZERO};`);
  add(
    ".checkbox::before",
    `content:"";position:static;display:block;width:75%;height:75%;padding:0;opacity:0;rotate:none;translate:none;clip-path:none;box-shadow:none;background:currentColor;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m5 12 4 4L19 6'/%3E%3C/svg%3E") center/contain no-repeat;transition:opacity .1s;`,
  );
  add(
    ".radio::before",
    'content:"";display:block;width:50%;height:50%;border-radius:9999px;background:currentColor;box-shadow:none;opacity:0;',
  );
  add(
    [
      ".checkbox:checked",
      '.checkbox[aria-checked="true"]',
      ".radio:checked",
      '.radio[aria-checked="true"]',
    ],
    `background-color:${c("primary")};border-color:${c("primary")};color:${c("primary-foreground")};animation:none;`,
  );
  add(
    [
      ".checkbox:checked::before",
      '.checkbox[aria-checked="true"]::before',
      ".radio:checked::before",
      '.radio[aria-checked="true"]::before',
    ],
    "opacity:1;rotate:none;translate:none;clip-path:none;box-shadow:none;",
  );
  add(
    [".checkbox:indeterminate", '.checkbox[aria-checked="mixed"]'],
    `background:${c("primary")};border-color:${c("primary")};color:${c("primary-foreground")};`,
  );
  add(
    [
      ".checkbox:indeterminate::before",
      '.checkbox[aria-checked="mixed"]::before',
    ],
    "opacity:1;width:60%;height:2px;mask:none;rotate:none;translate:none;clip-path:none;",
  );
  add(
    ".checkbox:focus-visible",
    `outline:none;border-color:${c("ring")};box-shadow:${ring()},${p.checkboxShadow ? SHADOW.xs : ZERO};`,
  );
  add(
    ".radio:focus-visible",
    `outline:none;border-color:${c("ring")};box-shadow:${ring(p.radioFocusWidth, p.radioFocusAlpha)};`,
  );
  add(
    '.checkbox[aria-invalid="true"]',
    `border-color:${ld(c("destructive"), mix("destructive", 0.5))};box-shadow:${invalidRing};`,
  );
  add(
    '.radio[aria-invalid="true"]',
    `border-color:${ld(c("destructive"), mix("destructive", 0.5))};box-shadow:0 0 0 ${p.radioFocusWidth}px ${ld(mix("destructive", 0.2), mix("destructive", 0.4))};`,
  );
  if (key === "sera")
    add(
      [".radio:checked", '.radio[aria-checked="true"]'],
      `background:transparent;border-color:${c("foreground")};color:${c("foreground")};`,
    );

  const t = p.toggleSize.default;
  const small = p.toggleSize.sm;
  add(
    ".toggle",
    `--ad-toggle-width:calc(${t.w} * var(--ad-toggle-scale,1));--ad-toggle-height:calc(${t.h} * var(--ad-toggle-scale,1));--ad-thumb-width:calc(${t.tw} * var(--ad-toggle-scale,1));--ad-thumb-height:calc(${t.th} * var(--ad-toggle-scale,1));--ad-toggle-border:${p.toggleBorder}px;--ad-thumb-offset:${p.thumbOffset};display:inline-flex;align-items:center;position:relative;appearance:none;flex-shrink:0;cursor:pointer;vertical-align:middle;padding:0;grid-template-columns:none;width:var(--ad-toggle-width);height:var(--ad-toggle-height);min-height:0;border:var(--ad-toggle-border) solid ${key === "sera" ? mix("input", 0.5) : "transparent"};border-radius:${p.toggleRadius};background-color:${p.filled ? mix("input", 0.9) : ld(c("input"), key === "sera" ? c("input") : mix("input", 0.8))};background-image:none;color:inherit;box-shadow:${p.toggleShadow ? SHADOW.xs : ZERO};outline:none;outline-offset:0;transition:background-color .15s,border-color .15s,box-shadow .15s;`,
  );
  add(
    ".toggle.toggle-sm",
    `--ad-toggle-width:${small.w};--ad-toggle-height:${small.h};--ad-thumb-width:${small.tw};--ad-thumb-height:${small.th};`,
  );
  for (const [size, scale] of [
    ["xs", 0.6],
    ["lg", 1.25],
    ["xl", 1.5],
  ] as const)
    add(`.toggle.toggle-${size}`, `--ad-toggle-scale:${scale};`);
  add(
    ".toggle::before",
    `content:"";position:absolute;display:block;inset-inline-start:var(--ad-thumb-offset);top:50%;width:var(--ad-thumb-width);height:var(--ad-thumb-height);min-height:0;aspect-ratio:auto;border:0;border-radius:${p.toggleRadius};background-color:${ld(c("background"), c("foreground"))};background-image:none;box-shadow:${p.thumbShadow ? SHADOW.sm : ZERO};transform:translateY(-50%);translate:none;transition:inset-inline-start .15s,background-color .15s;`,
  );
  add(
    [
      ".toggle:checked",
      '.toggle[aria-checked="true"]',
      ".toggle:has(>input:checked)",
    ],
    `background-color:${c("primary")};border-color:${p.toggleBorder === 2 || key === "sera" ? c("primary") : "transparent"};grid-template-columns:none;`,
  );
  add(
    [
      ".toggle:checked::before",
      '.toggle[aria-checked="true"]::before',
      ".toggle:has(>input:checked)::before",
    ],
    `inset-inline-start:calc(var(--ad-toggle-width) - 2 * var(--ad-toggle-border) - var(--ad-thumb-width) - var(--ad-thumb-offset));background-color:${ld(c("background"), c("primary-foreground"))};translate:none;`,
  );
  add(
    [".toggle:focus-visible", ".toggle:has(:focus-visible)"],
    `outline:none;${p.filled || key === "sera" ? "" : `border-color:${c("ring")};`}box-shadow:${ring()},${p.toggleShadow ? SHADOW.xs : ZERO};`,
  );
  add(
    [".checkbox:disabled", ".radio:disabled", ".toggle:disabled"],
    "opacity:.5;cursor:not-allowed;pointer-events:none;",
  );
  add(".toggle:disabled::before", "border:0;");

  /* A .tabs element is the tab list; panels remain sibling .tab-content nodes. */
  add(
    ".tabs",
    `display:inline-flex;align-items:center;justify-content:center;flex-flow:row nowrap;width:fit-content;height:${p.tabsHeight};gap:0;background:${c("muted")};color:${c("muted-foreground")};border:0;box-shadow:none;${geometry("tabs-list")}`,
  );
  add(
    ".tabs > .tab",
    `display:inline-flex;position:relative;align-items:center;justify-content:center;flex:1 1 auto;white-space:nowrap;width:auto;min-height:0;height:calc(100% - 1px);cursor:pointer;border:1px solid transparent;background:transparent;background-image:none;color:${ld(mix("foreground", 0.6), c("muted-foreground"))};outline:none;outline-offset:0;box-shadow:none;${geometry("tabs-trigger")}`,
  );
  add(".tabs > .tab:hover", `color:${c("foreground")};`);
  add(
    '.tabs > .tab:is(.tab-active,[aria-selected="true"],:checked)',
    `background:${ld(c("background"), mix("input", 0.3))};border-color:${ld("transparent", c("input"))};color:${c("foreground")};box-shadow:${p.tabActiveShadow ? SHADOW.sm : ZERO};`,
  );
  add(
    ".tabs > .tab:focus-visible",
    `outline:none;border-color:${c("ring")};box-shadow:${ring()};`,
  );
  add(
    '.tabs > .tab:is(:disabled,[disabled],[aria-disabled="true"])',
    "pointer-events:none;opacity:.5;",
  );
  add(
    ".tab-content",
    `font-size:${["lyra", "mira"].includes(key) ? ".75rem" : ".875rem"};border:0;outline:none;background:transparent;`,
  );
  add(
    ".tabs.tabs-border",
    "background:transparent;border-radius:0;padding-inline:0;gap:.25rem;",
  );
  add(
    ".tabs.tabs-border > .tab",
    "background:transparent;border-radius:0;box-shadow:none;",
  );
  // The adapter owns the underline; suppress daisyUI's second underline.
  add(".tabs.tabs-border > .tab::before", "content:none;");
  add(
    '.tabs.tabs-border > .tab:is(.tab-active,[aria-selected="true"],:checked)',
    `background:transparent;border-color:transparent;border-bottom-color:${c("foreground")};border-bottom-width:2px;box-shadow:none;`,
  );
  // Native radio tabs place their panels inside the same flex container.
  add(".tabs:has(> .tab-content)", "width:100%;height:auto;flex-wrap:wrap;");
  add(".tabs:has(> .tab-content) > .tab", `height:${p.tabsHeight};`);
  add(".tabs > .tab-content", "height:auto;padding:1rem 0 0;margin:0;");

  /* Dropdowns keep daisyUI .dropdown-content/.menu and native details behavior. */
  add(
    ".menu",
    `display:flex;flex-direction:column;gap:0;border:0;background:${c("popover")};color:${c("popover-foreground")};box-shadow:0 0 0 1px ${mix("foreground", 0.1)},${SHADOW[p.popoverShadow]};${geometry("dropdown-menu-content")}`,
  );
  add(
    ".menu li > :is(a,button,summary):not(.menu-title)",
    `display:flex;align-items:center;width:100%;cursor:pointer;text-align:left;min-height:0;color:inherit;background:transparent;border:0;outline:none;${geometry("dropdown-menu-item")}`,
  );
  add(
    ".menu li > :is(a,button,summary):not(.menu-title):is(:hover,:focus-visible,.menu-active)",
    `background:${c("accent")};color:${c("accent-foreground")};`,
  );
  add(
    ".menu .menu-title",
    `display:block;font-weight:500;color:${c("muted-foreground")};${geometry("dropdown-menu-label")}`,
  );
  add('.menu [aria-disabled="true"]', "pointer-events:none;opacity:.5;");
  add(
    ".menu hr",
    `height:1px;border:0;background:${c("border")};margin:.25rem -.25rem;`,
  );

  /* Text and field helpers are intentionally scoped to component classes. */
  add(
    [".label", ".fieldset-legend", ".field-label"],
    `display:flex;align-items:center;color:${c("foreground")};${geometry("label")}`,
  );
  add([".label-text", ".label > span"], "color:inherit;");
  add(
    ".fieldset",
    `display:grid;min-width:0;padding:0;margin:0;border:0;${geometry("field")}`,
  );
  add(
    [".field-description", ".label-text-alt", ".fieldset-label"],
    `color:${c("muted-foreground")};${geometry("field-description")}`,
  );
  add(".field-error", `color:${c("destructive")};${geometry("field-error")}`);
  add(
    ".progress",
    `appearance:none;width:100%;overflow:hidden;border:0;background:${c("muted")};color:${c("primary")};${geometry("progress")}`,
  );
  add(
    ".progress::-webkit-progress-bar",
    `background:${c("muted")};border-radius:inherit;`,
  );
  add(
    ".progress::-webkit-progress-value",
    "background:currentColor;border-radius:inherit;",
  );
  add(
    ".progress::-moz-progress-bar",
    "background:currentColor;border-radius:inherit;",
  );
  add(
    ".divider",
    `color:${c("border")};min-height:1px;height:1px;margin-block:1rem;`,
  );
  add(
    [".divider::before", ".divider::after"],
    `height:1px;background:${c("border")};`,
  );
  rules.push(
    `@media(prefers-reduced-motion:reduce){${S} :is(.btn,.input,.textarea,.select,.checkbox,.radio,.toggle,.toggle::before,.tab){transition:none;}}`,
  );
  return rules.join("\n");
}

export const ADAPTER = { buildCSS, profiles: PROFILES };
