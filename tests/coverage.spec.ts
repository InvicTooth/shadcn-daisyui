import { expect, test } from "@playwright/test";
import { compile } from "@tailwindcss/node";
import profiles from "../src/data/profiles.json" with { type: "json" };
import { demos } from "../src/demos";
import { nativeComponents } from "./native-components";

test("every native component retains theme colors and styling in exported CSS", async ({
  page,
  context,
}) => {
  test.setTimeout(120000);
  const modules = await nativeComponents();
  const roots = modules
    .filter((m) => m.name !== "calendar")
    .map((m) => m.selector);
  const compiler = await compile(
    '@import "tailwindcss";@plugin "daisyui"{themes:false;}',
    { base: process.cwd(), onDependency: () => {} },
  );
  const external = await context.newPage();
  await page.goto("/");
  await page.locator("#theme-select").selectOption("blue");
  await page.locator("#tab-components").click();
  await expect(page.locator("#panel-components .demo-section")).toHaveCount(
    demos.length,
  );
  const failures: string[] = [];
  try {
    for (const style of Object.keys(profiles)) {
      await page.locator("#style-select").selectOption(style);
      if (!["lyra", "sera"].includes(style))
        await page.locator("#radius-select").selectOption("default");
      await page.locator("#get-code").click();
      await page.locator('[data-code="plain"]').click();
      const css = await page.locator("#export-code").inputValue();
      await page.locator('[data-close="code-dialog"]').click();
      for (const mode of ["light", "dark"]) {
        await page.locator(`#mode-${mode}`).click();
        const html = await page.locator("#panel-components").evaluate((el) => {
          const clone = el.cloneNode(true) as HTMLElement;
          const inputs = el.querySelectorAll<HTMLInputElement>("input");
          clone
            .querySelectorAll<HTMLInputElement>("input")
            .forEach((input, i) => {
              input.toggleAttribute("checked", inputs[i].checked);
            });
          const contents = el.querySelectorAll<HTMLElement>(".demo-content");
          clone
            .querySelectorAll<HTMLElement>(".demo-content")
            .forEach((content, i) => {
              // Keep the same available width without importing showcase layout CSS.
              content.style.width = `${contents[i].getBoundingClientRect().width}px`;
            });
          return clone.innerHTML;
        });
        const candidates = [
          ...new Set(
            [...html.matchAll(/class="([^"]+)"/g)].flatMap((m) =>
              m[1].split(" "),
            ),
          ),
        ];
        const base = compiler.build(candidates);
        await external.setContent(
          `<!doctype html><html data-theme="test"><head><style>${base}\n${css}</style></head><body><div id="samples" style="font-size:.875rem" data-theme="neutral-blue${mode === "dark" ? "-dark" : ""}">${html}</div></body></html>`,
        );
        await external
          .locator("[data-indeterminate]")
          .evaluateAll((elements) => {
            for (const element of elements)
              (element as HTMLInputElement).indeterminate = true;
          });
        const inspect = (el: Element, selectors: string[]) =>
          Array.from(el.querySelectorAll(selectors.join(","))).map((node) => {
            const s = getComputedStyle(node);
            return {
              tag: node.tagName,
              classes: node.className,
              color: s.color,
              background: s.backgroundColor,
              border: s.borderTopColor,
              radius: s.borderTopLeftRadius,
              font: node.matches("input:is([type=checkbox],[type=radio])")
                ? null
                : s.fontSize,
              opacity: s.opacity,
              // Flex/grid parents blockify inline boxes without changing their inner layout.
              display: s.display.replace(/^inline-/, ""),
              geometry: node.matches(
                ".stack,.hover-gallery,.diff,.otp,.countdown",
              )
                ? (() => {
                    const root = node.getBoundingClientRect();
                    const round = (n: number) => Math.round(n * 10) / 10;
                    return {
                      width: round(root.width),
                      height: round(root.height),
                      children: [...node.children].map((child) => {
                        const rect = child.getBoundingClientRect();
                        return [
                          round(rect.x - root.x),
                          round(rect.y - root.y),
                          round(rect.width),
                          round(rect.height),
                        ];
                      }),
                    };
                  })()
                : null,
            };
          });
        const before = await page
            .locator("#panel-components")
            .evaluate(inspect, roots),
          after = await external.locator("#samples").evaluate(inspect, roots);
        expect(after.length).toBe(before.length);
        for (let i = 0; i < before.length; i++)
          if (JSON.stringify(before[i]) !== JSON.stringify(after[i]))
            failures.push(
              `${style} ${mode}: ${JSON.stringify(before[i])} != ${JSON.stringify(after[i])}`,
            );
      }
    }
  } finally {
    await external.close();
  }
  expect(
    failures.slice(0, 15),
    `${failures.length} export differences`,
  ).toEqual([]);
});

test("semantic colors, extra sizes and plain CSS theme controllers remain usable", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.locator("#theme-select").selectOption("blue");
  await page.locator("#get-code").click();
  await page.locator('[data-code="plain"]').click();
  const css = await page.locator("#export-code").inputValue();
  const roles = ["info", "success", "warning", "neutral"],
    sizes = ["xs", "sm", "md", "lg", "xl"];
  const html = `<input class="theme-controller" value="neutral-blue-dark" type="checkbox"/>${roles.map((role) => `<div data-role="${role}"><i style="background:var(--color-${role});color:var(--color-${role}-content)"></i><span class="badge badge-${role}">Status</span><input type="checkbox" class="checkbox checkbox-${role}" checked/><progress class="progress progress-${role}" value="50" max="100"></progress><button class="btn btn-${role} btn-outline">Save</button></div>`).join("")}${sizes.map((size) => `<input type="checkbox" class="checkbox checkbox-${size}"/>`).join("")}`;
  const compiler = await compile(
    '@import "tailwindcss";@plugin "daisyui"{themes:false;}',
    { base: process.cwd(), onDependency: () => {} },
  );
  const base = compiler.build(
    [...html.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(" ")),
  );
  const external = await context.newPage();
  try {
    await external.setContent(
      `<!doctype html><html data-theme="neutral-blue"><head><style>${base}${css}</style></head><body>${html}</body></html>`,
    );
    for (const mode of [false, true]) {
      await external.locator(".theme-controller").setChecked(mode);
      const failures = await external.evaluate(() =>
        Array.from(
          document.querySelectorAll<HTMLElement>("[data-role]"),
        ).flatMap((row) => {
          const style = (selector: string) => {
            const element = row.querySelector(selector);
            if (!element) throw new Error(`Missing variant probe: ${selector}`);
            return getComputedStyle(element);
          };
          const role = style("i"),
            badge = style(".badge"),
            checkbox = style(".checkbox"),
            progress = style(".progress"),
            button = style(".btn");
          return [
            badge.backgroundColor === role.backgroundColor,
            checkbox.backgroundColor === role.backgroundColor,
            progress.color === role.backgroundColor,
            button.borderTopColor === role.backgroundColor,
          ]
            .map((same, i) => (same ? "" : `${row.dataset.role} ${i}`))
            .filter(Boolean);
        }),
      );
      expect(failures).toEqual([]);
      await expect(external.locator("html")).toHaveCSS(
        "color-scheme",
        mode ? "dark" : "light",
      );
    }
    const widths = await external
      .locator("body > .checkbox")
      .evaluateAll((es) => es.map((e) => e.getBoundingClientRect().width));
    expect(widths.every((w, i) => !i || w > widths[i - 1])).toBe(true);
  } finally {
    await external.close();
  }
});

test("daisyUI variable overrides update adapted components in every style and mode", async ({
  page,
  context,
}) => {
  await page.goto("/");
  const roles = ["primary", "secondary", "accent"];
  const samples =
    roles
      .map(
        (role) =>
          `<div data-role="${role}"><i style="background:var(--color-${role});color:var(--color-${role}-content)"></i><button class="btn btn-${role}">Save</button><span class="badge badge-${role}">New</span><div class="chat-bubble chat-bubble-${role}">Hello</div></div>`,
      )
      .join("") +
    '<i id="base" style="background:var(--color-base-100);color:var(--color-base-content)"></i><input class="checkbox checkbox-primary" type="checkbox" checked/><input class="toggle toggle-primary" type="checkbox" checked/><input class="range range-primary" type="range"/>';
  const compiler = await compile(
    '@import "tailwindcss";@plugin "daisyui"{themes:false;}',
    { base: process.cwd(), onDependency: () => {} },
  );
  const base = compiler.build(
    [...samples.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(" ")),
  );
  const external = await context.newPage();
  try {
    for (const style of Object.keys(profiles)) {
      await page.locator("#style-select").selectOption(style);
      await page.locator("#get-code").click();
      await page.locator('[data-code="plain"]').click();
      const css = await page.locator("#export-code").inputValue();
      await page.locator('[data-close="code-dialog"]').click();
      for (const mode of ["light", "dark"]) {
        await external.setContent(
          `<html data-theme="outside"><head><style>${base}${css}*{transition:none!important}</style></head><body><div id="theme" data-theme="neutral${mode === "dark" ? "-dark" : ""}" style="--color-primary:#c52746;--color-primary-content:#fff0dd;--color-secondary:#1b6a4b;--color-secondary-content:#f2fff7;--color-accent:#4d26af;--color-accent-content:#f5f0ff;--color-base-100:#faf2ef;--color-base-content:#243642">${samples}</div></body></html>`,
        );
        const failures = await external.evaluate((profile) => {
          const styleOf = (selector: string, root: ParentNode = document) => {
            const el = root.querySelector(selector);
            if (!el) throw new Error(`Missing override probe: ${selector}`);
            return getComputedStyle(el);
          };
          const failures: string[] = [];
          for (const row of document.querySelectorAll<HTMLElement>(
            "[data-role]",
          )) {
            const expected = styleOf("i", row);
            for (const selector of [".btn", ".badge", ".chat-bubble"]) {
              const actual = styleOf(selector, row);
              // Sera's primary/secondary badges intentionally use text-only source styles.
              if (
                profile === "sera" &&
                selector === ".badge" &&
                row.dataset.role !== "accent"
              ) {
                if (actual.backgroundColor !== "rgba(0, 0, 0, 0)")
                  failures.push(`${row.dataset.role} ${selector}`);
                continue;
              }
              if (
                actual.backgroundColor !== expected.backgroundColor ||
                actual.color !== expected.color
              )
                failures.push(`${row.dataset.role} ${selector}`);
            }
          }
          const primary = styleOf('[data-role="primary"] i');
          for (const selector of [".checkbox", ".toggle"])
            if (styleOf(selector).backgroundColor !== primary.backgroundColor)
              failures.push(selector);
          if (styleOf(".range").color !== primary.backgroundColor)
            failures.push(".range");
          const base = styleOf("#base"),
            theme = styleOf("#theme");
          if (
            theme.backgroundColor !== base.backgroundColor ||
            theme.color !== base.color
          )
            failures.push("base");
          return failures;
        }, style);
        expect(failures, `${style} ${mode}`).toEqual([]);
      }
    }
  } finally {
    await external.close();
  }
});
