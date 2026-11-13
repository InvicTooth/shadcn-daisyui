import styles from "./data/component-styles.json";

export function componentCSS(style: string, scope: string) {
  const geometry = styles[style as keyof typeof styles];
  const rules: [string | string[], string][] = [
    [
      ".collapse",
      "border-radius:0;background:transparent;border-color:var(--sc-border);min-height:0;",
    ],
    [".collapse-title", "min-height:0;padding-inline:0;"],
    [".collapse-content", "padding-inline:0;"],
    [".table", "border-collapse:collapse;"],
    [".table :is(td,th,tr)", "border-color:var(--sc-border);"],
    [".table th", "padding-block:0;"],
    [".table :is(thead,tfoot)", "font-size:inherit;"],
    [".alert", "border-color:var(--sc-border);box-shadow:none;"],
    [
      ".range",
      "--range-bg:var(--color-base-200);--range-thumb:var(--color-base-100);--range-thumb-size:.875rem;color:var(--color-primary);width:100%;",
    ],
    [
      ".range::-moz-range-thumb",
      "border:1px solid var(--sc-ring);border-radius:100%;background:var(--color-base-100);width:.75rem;height:.75rem;",
    ],
    [
      ".modal-box",
      "max-height:85dvh;overflow-y:auto;display:flex;flex-direction:column;gap:1rem;",
    ],
    [
      ".modal-action",
      "display:flex;justify-content:flex-end;gap:.5rem;margin:0;",
    ],
    [
      ".drawer-side > :not(.drawer-overlay)",
      "background:var(--color-base-100);color:var(--color-base-content);border-inline-end:1px solid var(--sc-border);",
    ],
    [".otp > span", "inline-size:var(--otp-w);block-size:var(--otp-size);"],
    [
      ".otp",
      "--otp-size:calc(var(--size-field) * 10);--otp-ch:calc(var(--size-field) * 5);--otp-gap:.25rem;font-size:min(1.25rem,calc(var(--otp-size) * .6));",
    ],
    [
      ".otp.otp-sm",
      "--otp-size:calc(var(--size-field) * 9);--otp-ch:calc(var(--size-field) * 4.5);",
    ],
    [".otp.otp-joined", "--otp-gap:0rem;"],
    [
      ".otp > input",
      "line-height:1;flex-shrink:0;letter-spacing:calc(var(--stride) - 1ch);padding-inline-start:calc((var(--otp-w) - 1ch) / 2 - 1px);",
    ],
    [
      ".otp::after",
      "margin-inline-start:calc((1ch - var(--otp-w)) / 2 - var(--otp-gap));",
    ],
    [
      ".tooltip::before",
      "background:var(--color-base-content);color:var(--color-base-100);",
    ],
    [".skeleton", "background:var(--color-base-200);"],
    [".list .list-row", "border-color:transparent;"],
    [
      ".join .btn",
      "border-start-start-radius:var(--join-ss,0);border-start-end-radius:var(--join-se,0);border-end-start-radius:var(--join-es,0);border-end-end-radius:var(--join-ee,0);",
    ],
    [
      ".join input.btn:checked",
      "background:var(--color-accent);color:var(--color-accent-content);border-color:var(--sc-border);",
    ],
    [".breadcrumbs", "font-size:.875rem;color:var(--sc-muted-foreground);"],
    [".avatar.avatar-placeholder > div", "display:grid;place-items:center;"],
    [
      ".select::picker(select)",
      "padding:.25rem;background:var(--sc-popover);color:var(--sc-popover-foreground);border-color:var(--sc-border);",
    ],
    [
      ".select option:is(:checked,:hover,:focus)",
      "background:var(--color-accent);color:var(--color-accent-content);",
    ],
    [
      ".file-input",
      "min-height:0;color:var(--color-base-content);font-weight:400;",
    ],
    [
      ".file-input::file-selector-button",
      "background:transparent;color:inherit;border:0;border-radius:0;box-shadow:none;",
    ],
    [".file-input:disabled", "opacity:.5;"],
    [".validator:user-invalid", "border-color:var(--color-error);"],
    [".validator:user-valid", "border-color:var(--color-success);"],
    [
      ".chat-bubble",
      "min-height:0;max-width:100%;background:var(--color-secondary);color:var(--color-secondary-content);",
    ],
    [
      ".mockup-code",
      "background:var(--color-base-200);color:var(--color-base-content);border:1px solid var(--sc-border);",
    ],
    [
      ".timeline-box",
      "background:var(--sc-card);color:var(--sc-card-foreground);border:1px solid var(--sc-border);border-radius:var(--radius-box);padding:calc(var(--size-field) * 4);",
    ],
    [".stat", "padding:calc(var(--size-field) * 4);"],
    [".stat-value", "font-size:calc(var(--size-field) * 10);line-height:1.2;"],
    [":is(.stat-title,.stat-desc)", "color:var(--sc-muted-foreground);"],
    [".hero-content", "padding:calc(var(--size-field) * 6);"],
    [".footer", "gap:calc(var(--size-field) * 6);font-size:.875rem;"],
    [
      ".dock",
      "height:calc(var(--size-field) * 20);background:var(--sc-card);color:var(--sc-card-foreground);border-color:var(--sc-border);",
    ],
    [
      ".dock > :is(.dock-active,[aria-current=page])",
      "color:var(--color-primary);",
    ],
    [".link", "color:var(--color-base-content);text-underline-offset:4px;"],
    [
      ".link:focus-visible",
      "outline:2px solid var(--sc-ring);outline-offset:3px;",
    ],
    [".tab-content", "color:var(--color-base-content);"],
    [".divider", "height:auto;min-height:1px;"],
  ];
  // daisyUI-only semantic variants keep their meaning after the source adapters.
  for (const role of [
    "primary",
    "secondary",
    "accent",
    "neutral",
    "info",
    "success",
    "warning",
    "error",
  ]) {
    const color = `var(--color-${role})`,
      content = `var(--color-${role}-content)`;
    rules.push(
      [
        `.badge.badge-${role}:not(.badge-outline,.badge-ghost)`,
        ["neutral", "info", "success", "warning"].includes(role)
          ? `background:${color};color:${content};`
          : "",
      ],
      [
        `.chat-bubble.chat-bubble-${role}`,
        `background:${color};color:${content};`,
      ],
      [
        [
          `.progress.progress-${role}`,
          `.range.range-${role}`,
          `.link.link-${role}`,
        ],
        `color:${color};`,
      ],
      [
        [
          `.checkbox.checkbox-${role}:is(:checked,:indeterminate)`,
          `.radio.radio-${role}:checked`,
        ],
        role === "primary"
          ? ""
          : `background:${color};border-color:${color};color:${content};`,
      ],
      [`.toggle.toggle-${role}:checked`, `background:${color};`],
      [
        [
          `.input.input-${role}`,
          `.textarea.textarea-${role}`,
          `.select.select-${role}`,
          `.file-input.file-input-${role}`,
        ],
        `border-color:${color};`,
      ],
      [
        [
          `.badge.badge-${role}.badge-outline`,
          `.badge.badge-${role}.badge-dash`,
        ],
        `background:transparent;border-color:${color};color:${color};`,
      ],
      [
        `.badge.badge-${role}.badge-soft`,
        `background:color-mix(in oklab,${color} 10%,transparent);color:${color};border-color:transparent;`,
      ],
      [
        `.btn.btn-${role}.btn-soft`,
        `background:color-mix(in oklab,${color} 10%,transparent);color:${color};border-color:transparent;`,
      ],
      [
        `.btn.btn-${role}.btn-soft:hover`,
        `background:color-mix(in oklab,${color} 20%,transparent);`,
      ],
      [
        [`.btn.btn-${role}.btn-outline`, `.btn.btn-${role}.btn-dash`],
        `--ad-btn-bd:${color};--ad-btn-fg:${color};--ad-btn-hover:${color};--ad-btn-hover-fg:${content};`,
      ],
    );
  }
  // Extra daisyUI sizes have no shadcn counterpart; retain a monotonic scale.
  for (const [size, factor] of [
    ["xs", 4],
    ["sm", 5],
    ["md", 6],
    ["lg", 7],
    ["xl", 8],
  ] as const) {
    rules.push([
      [`.checkbox.checkbox-${size}`, `.radio.radio-${size}`],
      `width:calc(var(--size-selector) * ${factor});height:calc(var(--size-selector) * ${factor});`,
    ]);
  }
  for (const [size, factor, font] of [
    ["xs", 6, ".625rem"],
    ["sm", 7, ".75rem"],
    ["lg", 9, ".875rem"],
    ["xl", 10, "1rem"],
  ] as const) {
    rules.push([
      `.badge.badge-${size}`,
      `height:calc(var(--size-field) * ${factor});font-size:${font};`,
    ]);
  }
  rules.push(
    [
      [".input.input-xl", ".select.select-xl", ".file-input.file-input-xl"],
      "height:calc(var(--size-field) * 14);font-size:1rem;",
    ],
    [
      ".select.select-xs",
      "height:calc(var(--size-field) * 6);font-size:.75rem;",
    ],
    [".select.select-lg", "height:calc(var(--size-field) * 12);"],
    [
      ".file-input.file-input-xs",
      "height:calc(var(--size-field) * 6);font-size:.75rem;",
    ],
    [
      ".file-input.file-input-sm",
      "height:calc(var(--size-field) * 8);font-size:.75rem;",
    ],
    [".file-input.file-input-lg", "height:calc(var(--size-field) * 12);"],
    [
      ".textarea.textarea-xs",
      "min-height:calc(var(--size-field) * 12);font-size:.625rem;",
    ],
    [
      ".textarea.textarea-sm",
      "min-height:calc(var(--size-field) * 16);font-size:.75rem;",
    ],
    [
      ".textarea.textarea-lg",
      "min-height:calc(var(--size-field) * 24);font-size:1rem;",
    ],
    [
      ".textarea.textarea-xl",
      "min-height:calc(var(--size-field) * 28);font-size:1.125rem;",
    ],
  );
  return (
    geometry.globals +
    `\n${scope} {\n${geometry.rules}\n}\n` +
    `\n${scope} {\n` +
    rules
      .filter(([, body]) => body)
      .map(
        ([selector, body]) =>
          `${(Array.isArray(selector) ? selector : [selector]).map((part) => `& ${part}`).join(",")}{${body}}`,
      )
      .join("\n") +
    "\n@supports(appearance:base-select){& .select,& .select::picker(select){appearance:base-select;}}\n" +
    // Shadow-only source focus rings disappear in forced colors. Use system outlines.
    `@media(forced-colors:active){
& :is(.btn,.input,.textarea,.select,.file-input,.checkbox,.radio,.toggle):focus-visible,& .tabs>.tab:focus-visible,& .menu li>:is(a,button,summary):focus-visible{outline:2px solid Highlight;outline-offset:2px;box-shadow:none;}
& .btn:is(:disabled,.btn-disabled,[aria-disabled="true"]),& .menu li>:is(a,button,summary):is(:disabled,[aria-disabled="true"]){color:GrayText;border-color:GrayText;}
& :is(.checkbox,.radio,.toggle){border:1px solid CanvasText;}
& .toggle{--ad-toggle-border:1px;}
& .checkbox::before,& .radio::before,& .toggle::before,& .toggle:checked::before,& .toggle:has(:checked)::before{forced-color-adjust:none;background-color:CanvasText;outline-color:CanvasText;}
}\n}`
  );
}
