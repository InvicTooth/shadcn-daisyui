import { expect, test } from "bun:test";
import { componentMap } from "../scripts/component-map";
import { demos } from "../src/demos";
import english from "../src/locales/en-US.json";
import { nativeComponents } from "./native-components";

test("every installed daisyUI component module has a preview", async () => {
  const native = await nativeComponents();
  const modules = native.map((m) => m.name);
  const covered = new Set(demos.flatMap((d) => d.components));
  expect(modules.filter((name) => !covered.has(name))).toEqual([]);
  expect(new Set(demos.map((d) => d.id)).size).toBe(demos.length);
  for (const demo of demos) {
    expect(Object.hasOwn(english, `component.${demo.id}`)).toBe(true);
    const counts = new Map<string, number>();
    const parser = new HTMLRewriter();
    for (const name of demo.components) {
      if (name === "calendar") continue; // This preview documents CSS integration only.
      counts.set(name, 0);
      const selector =
        native.find((m) => m.name === name)?.selector ?? `.${name}`;
      parser.on(selector, {
        element() {
          counts.set(name, (counts.get(name) ?? 0) + 1);
        },
      });
    }
    await parser.transform(new Response(demo.html)).text();
    for (const [name, count] of counts)
      expect(
        count,
        `${demo.id} declares ${name} but must render it`,
      ).toBeGreaterThan(0);
  }
  expect(demos.find((d) => d.components.includes("calendar"))?.note).toBe(
    "gallery.calendarNote",
  );
});
test("mapped rules remain present in the pinned upstream profiles", async () => {
  const data = await Bun.file("src/data/themes.json").json();
  for (const [style, rules] of Object.entries(data.componentRules)) {
    const source = await Bun.file(
      `tests/fixtures/shadcn/style-${style}.css`,
    ).text();
    for (const rule of rules as string[]) {
      expect(componentMap).toHaveProperty(rule);
      expect(source).toMatch(new RegExp(`\\.cn-${rule}\\s*\\{`));
    }
  }
});
