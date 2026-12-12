import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { compile } from "@tailwindcss/node";
import DATA from "../src/data/themes.json" with { type: "json" };

const buttonBase = /cva\(\s*"([^"]+)"/.exec(
  readFileSync("tests/fixtures/shadcn/button.txt", "utf8"),
)?.[1];
if (!buttonBase) throw new Error("Upstream button base class format changed");
export function referenceHTML(source: string) {
  return source.replaceAll('class="cn-button ', `class="${buttonBase} `);
}

// Compile the unadapted upstream stylesheet, independently of either adapter.
export async function referenceCSS(style: string) {
  const source = await readFile(
    `tests/fixtures/shadcn/style-${style}.css`,
    "utf8",
  );
  const colors = Object.keys(DATA.palettes.neutral.light).filter(
    (name) => name !== "radius",
  );
  const aliases =
    colors.map((name) => `--color-${name}:var(--${name});`).join("") +
    Object.entries(DATA.radiusScale)
      .map(
        ([name, scale]) => `--radius-${name}:calc(var(--radius) * ${scale});`,
      )
      .join("");
  const compiler = await compile(
    `@import "tailwindcss";@import "tw-animate-css";@theme inline{${aliases}}@utility no-scrollbar{scrollbar-width:none;}@custom-variant dark (&:where(.dark,.dark *));${source.replace(/\bfont-(sans|mono|serif)\b/g, "")}`,
    { base: process.cwd(), onDependency: () => {} },
  );
  return compiler.build(
    referenceCases.flatMap((c) =>
      [...referenceHTML(c.source).matchAll(/class="([^"]+)"/g)].flatMap((m) =>
        m[1].split(" "),
      ),
    ),
  );
}
export function referenceTokens(style: string, mode: "light" | "dark") {
  const tokens = {
    ...DATA.palettes.neutral.light,
    ...DATA.palettes.blue.light,
    ...(mode === "dark"
      ? { ...DATA.palettes.neutral.dark, ...DATA.palettes.blue.dark }
      : {}),
    radius: ["lyra", "sera"].includes(style) ? "0px" : DATA.defaultRadius,
  };
  return [
    ...Object.entries(tokens),
    ...Object.entries(DATA.radiusScale).map(([name, scale]) => [
      `radius-${name}`,
      `calc(${tokens.radius} * ${scale})`,
    ]),
  ]
    .map(([key, value]) => `--${key}:${value};`)
    .join("");
}

export interface ReferenceCase {
  name: string;
  source: string;
  adapted: string;
  properties: string[];
  focus?: boolean;
  hover?: boolean;
  pseudo?: string;
  sourceSelector?: string;
  adaptedSelector?: string;
}
const dimensions = [
  "height",
  "borderTopLeftRadius",
  "fontSize",
  "paddingTop",
  "paddingLeft",
];
const colors = ["backgroundColor", "color"];
const field = [...dimensions, "borderTopColor", "borderTopWidth"];
export const referenceCases: ReferenceCase[] = [
  {
    name: "button",
    source:
      '<button class="cn-button cn-button-size-default cn-button-variant-default">Save</button>',
    adapted: '<button class="btn btn-primary">Save</button>',
    properties: [...dimensions, ...colors],
  },
  {
    name: "button hover",
    source:
      '<button class="cn-button cn-button-size-default cn-button-variant-default">Save</button>',
    adapted: '<button class="btn btn-primary">Save</button>',
    properties: colors,
    hover: true,
  },
  {
    name: "button outline",
    source:
      '<button class="cn-button cn-button-size-sm cn-button-variant-outline">Save</button>',
    adapted: '<button class="btn btn-sm btn-outline">Save</button>',
    properties: [...dimensions, ...colors, "borderTopColor"],
  },
  {
    name: "input",
    source: '<input class="cn-input" value="Email"/>',
    adapted: '<input class="input" value="Email"/>',
    properties: [...field, ...colors],
  },
  {
    name: "input invalid",
    source: '<input class="cn-input" aria-invalid="true"/>',
    adapted: '<input class="input" aria-invalid="true"/>',
    properties: ["borderTopColor", "boxShadow"],
  },
  {
    name: "input focus",
    source: '<input class="cn-input"/>',
    adapted: '<input class="input"/>',
    properties: ["borderTopColor", "boxShadow"],
    focus: true,
  },
  {
    name: "input disabled",
    source: '<input class="cn-input" disabled/>',
    adapted: '<input class="input" disabled/>',
    properties: ["backgroundColor"],
  },
  {
    name: "file input",
    source: '<input class="cn-input" type="file"/>',
    adapted: '<input class="file-input" type="file"/>',
    properties: [...field, ...colors],
  },
  {
    name: "textarea",
    source: '<textarea class="cn-textarea">Notes</textarea>',
    adapted: '<textarea class="textarea">Notes</textarea>',
    properties: [
      "borderTopLeftRadius",
      "fontSize",
      "paddingTop",
      "paddingLeft",
      ...colors,
    ],
  },
  {
    name: "select trigger",
    source:
      '<button class="cn-select-trigger" data-size="default">Theme</button>',
    adapted: '<select class="select"><option>Theme</option></select>',
    properties: ["height", "borderTopLeftRadius", "fontSize", "paddingLeft"],
  },
  {
    name: "small select trigger",
    source: '<button class="cn-select-trigger" data-size="sm">Theme</button>',
    adapted: '<select class="select select-sm"><option>Theme</option></select>',
    properties: ["height", "borderTopLeftRadius", "fontSize", "paddingLeft"],
  },
  {
    name: "select picker",
    source: '<div class="cn-select-content">Theme</div>',
    adapted: '<select class="select"><option>Theme</option></select>',
    properties: ["borderTopLeftRadius", ...colors],
    pseudo: "::picker(select)",
  },
  {
    name: "card",
    source: '<article class="cn-card">Account</article>',
    adapted: '<article class="card">Account</article>',
    properties: ["borderTopLeftRadius", "fontSize", "paddingTop", ...colors],
  },
  {
    name: "badge",
    source:
      '<span class="cn-badge cn-badge-variant-default" style="display:inline-flex">New</span>',
    adapted: '<span class="badge">New</span>',
    properties: [...dimensions, ...colors],
  },
  {
    name: "checkbox checked",
    source:
      '<button class="cn-checkbox" data-checked aria-checked="true"></button>',
    adapted: '<input class="checkbox" type="checkbox" checked/>',
    properties: ["width", "height", "borderTopLeftRadius", ...colors],
  },
  {
    name: "radio checked",
    source:
      '<button class="cn-radio-group-item" data-checked aria-checked="true"></button>',
    adapted: '<input class="radio" type="radio" checked/>',
    properties: ["width", "height", "borderTopLeftRadius", "backgroundColor"],
  },
  {
    name: "switch checked",
    source:
      '<button class="cn-switch" data-size="default" data-checked></button>',
    adapted: '<input class="toggle" type="checkbox" checked/>',
    properties: ["width", "height", "borderTopLeftRadius", "backgroundColor"],
  },
  {
    name: "menu item",
    source: '<button class="cn-dropdown-menu-item">Account</button>',
    adapted: '<ul class="menu"><li><button>Account</button></li></ul>',
    properties: [
      "borderTopLeftRadius",
      "fontSize",
      "paddingTop",
      "paddingLeft",
    ],
  },
  {
    name: "accordion",
    source: '<button class="cn-accordion-trigger">Question</button>',
    adapted:
      '<details class="collapse" open><summary class="collapse-title">Question</summary></details>',
    properties: [
      "borderTopLeftRadius",
      "fontSize",
      "paddingTop",
      "paddingBottom",
    ],
  },
  {
    name: "avatar",
    source: '<div class="cn-avatar cn-avatar-fallback">JD</div>',
    adapted: '<div class="avatar avatar-placeholder"><div>JD</div></div>',
    properties: ["width", "height", "borderTopLeftRadius", ...colors],
  },
  {
    name: "kbd",
    source: '<kbd class="cn-kbd">K</kbd>',
    adapted: '<kbd class="kbd">K</kbd>',
    properties: [...dimensions, ...colors],
  },
  {
    name: "alert",
    source: '<div class="cn-alert cn-alert-variant-default">Saved</div>',
    adapted: '<div class="alert">Saved</div>',
    properties: [
      "borderTopLeftRadius",
      "fontSize",
      "paddingTop",
      "paddingLeft",
      ...colors,
    ],
  },
  {
    name: "chat bubble",
    source: '<div class="cn-bubble-content">Hello</div>',
    adapted: '<div class="chat"><div class="chat-bubble">Hello</div></div>',
    properties: [
      "borderTopLeftRadius",
      "fontSize",
      "paddingTop",
      "paddingLeft",
    ],
  },
  {
    name: "OTP",
    source: '<div class="cn-input-otp-slot"></div>',
    adapted: '<label class="otp"><span></span><input maxlength="1"/></label>',
    properties: ["width", "height", "borderTopLeftRadius", "fontSize"],
  },
  {
    name: "table header",
    source:
      '<table class="cn-table"><thead><tr><th class="cn-table-head">Name</th></tr></thead></table>',
    adapted:
      '<table class="table"><thead><tr><th>Name</th></tr></thead></table>',
    properties: ["fontSize", "fontWeight", "paddingLeft", "height"],
  },
  {
    name: "skeleton",
    source: '<div class="cn-skeleton" style="height:20px"></div>',
    adapted: '<div class="skeleton" style="height:20px"></div>',
    properties: ["borderTopLeftRadius", "backgroundColor"],
  },
  {
    name: "modal",
    source: '<div class="cn-dialog-content">Account</div>',
    adapted: '<div class="modal-box">Account</div>',
    properties: [
      "borderTopLeftRadius",
      "fontSize",
      "paddingTop",
      "paddingLeft",
      ...colors,
      "borderTopWidth",
    ],
  },
  {
    name: "calendar integration",
    source: '<div class="cn-calendar">Calendar</div>',
    adapted: '<div class="cally">Calendar</div>',
    properties: ["paddingTop", "paddingLeft"],
  },
  {
    name: "button focus ring",
    source:
      '<button class="cn-button cn-button-size-default cn-button-variant-default">Save</button>',
    adapted: '<button class="btn btn-primary">Save</button>',
    properties: ["borderTopColor", "boxShadow"],
    focus: true,
  },
  {
    name: "button disabled",
    source:
      '<button class="cn-button cn-button-size-default" disabled>Save</button>',
    adapted: '<button class="btn" disabled>Save</button>',
    properties: ["opacity", "pointerEvents"],
  },
  {
    name: "textarea focus ring",
    source: '<textarea class="cn-textarea"></textarea>',
    adapted: '<textarea class="textarea"></textarea>',
    properties: ["borderTopColor", "boxShadow"],
    focus: true,
  },
  {
    name: "checkbox unchecked",
    source: '<button class="cn-checkbox"></button>',
    adapted: '<input class="checkbox" type="checkbox"/>',
    properties: ["width", "height", "backgroundColor", "borderTopColor"],
  },
  {
    name: "checkbox focus ring",
    source: '<button class="cn-checkbox"></button>',
    adapted: '<input class="checkbox" type="checkbox"/>',
    properties: ["borderTopColor", "boxShadow"],
    focus: true,
  },
  {
    name: "radio unchecked",
    source: '<button class="cn-radio-group-item"></button>',
    adapted: '<input class="radio" type="radio"/>',
    properties: ["width", "height", "backgroundColor", "borderTopColor"],
  },
  {
    name: "radio focus ring",
    source: '<button class="cn-radio-group-item"></button>',
    adapted: '<input class="radio" type="radio"/>',
    properties: ["borderTopColor", "boxShadow"],
    focus: true,
  },
  {
    name: "switch unchecked",
    source:
      '<button class="cn-switch" data-size="default" data-unchecked></button>',
    adapted: '<input class="toggle" type="checkbox"/>',
    properties: ["width", "height", "backgroundColor"],
  },
  {
    name: "small switch",
    source: '<button class="cn-switch" data-size="sm" data-unchecked></button>',
    adapted: '<input class="toggle toggle-sm" type="checkbox"/>',
    properties: ["width", "height", "borderTopLeftRadius", "backgroundColor"],
  },
  {
    name: "switch invalid",
    source:
      '<button class="cn-switch" data-size="default" data-unchecked aria-invalid="true"></button>',
    adapted: '<input class="toggle" type="checkbox" aria-invalid="true"/>',
    properties: ["borderTopColor", "boxShadow"],
  },
  {
    name: "checked switch invalid",
    source:
      '<button class="cn-switch" data-size="default" data-checked aria-invalid="true"></button>',
    adapted:
      '<input class="toggle" type="checkbox" checked aria-invalid="true"/>',
    properties: ["borderTopColor", "boxShadow", "backgroundColor"],
  },
  {
    name: "switch focus ring",
    source:
      '<button class="cn-switch" data-size="default" data-unchecked></button>',
    adapted: '<input class="toggle" type="checkbox"/>',
    properties: ["borderTopColor", "boxShadow"],
    focus: true,
  },
  ...[true, false].map(
    (checked): ReferenceCase => ({
      name: `switch thumb ${checked ? "checked" : "unchecked"}`,
      source: `<div class="group/switch" data-size="default"><span class="cn-switch-thumb" data-${checked ? "checked" : "unchecked"}></span></div>`,
      sourceSelector: ".cn-switch-thumb",
      adapted: `<input class="toggle" type="checkbox" ${checked ? "checked" : ""}/>`,
      pseudo: "::before",
      properties: ["width", "height", "borderTopLeftRadius", "backgroundColor"],
    }),
  ),
  {
    name: "table cell",
    source:
      '<table><tbody><tr><td class="cn-table-cell">Amount</td></tr></tbody></table>',
    adapted:
      '<table class="table"><tbody><tr><td>Amount</td></tr></tbody></table>',
    sourceSelector: "td",
    adaptedSelector: "td",
    properties: ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft"],
  },
  {
    name: "table row hover",
    source:
      '<table><tbody><tr class="cn-table-row"><td>Amount</td></tr></tbody></table>',
    adapted:
      '<table class="table"><tbody><tr><td>Amount</td></tr></tbody></table>',
    sourceSelector: "tr",
    adaptedSelector: "tr",
    properties: ["backgroundColor"],
    hover: true,
  },
];
