import { expect, test } from "bun:test";
import { compileComponents } from "../scripts/compile-components";
import generated from "../src/data/component-styles.json";
import profiles from "../src/data/profiles.json";

for (const style of Object.keys(profiles) as (keyof typeof generated)[]) {
  test(`${style}: generated component CSS matches the pinned source`, async () => {
    const source = await Bun.file(
      `tests/fixtures/shadcn/style-${style}.css`,
    ).text();
    expect(await compileComponents(source)).toEqual(generated[style]);
    expect(generated[style].rules).not.toMatch(
      /data-slot|data-state|data-open|data-closed|data-starting-style|data-ending-style|group\\\/|@property|@layer/,
    );
    expect(generated[style].globals).not.toMatch(
      /:root|--tw-animation-|@keyframes/,
    );
  });
}
