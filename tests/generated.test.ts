import { expect, test } from "bun:test";
import { compileComponents } from "../scripts/compile-components";
import { compileProfile, fingerprint } from "../scripts/compile-profile";
import generated from "../src/data/component-styles.json";
import profiles from "../src/data/profiles.json";
import data from "../src/data/themes.json";

for (const style of Object.keys(profiles) as (keyof typeof generated)[]) {
  test(`${style}: generated profile and component CSS match the pinned source`, async () => {
    const source = await Bun.file(
      `tests/fixtures/shadcn/style-${style}.css`,
    ).text();
    expect(fingerprint(source)).toBe(data.styleHashes[style]);
    expect((await compileProfile(source)).profile).toEqual(profiles[style]);
    expect(JSON.stringify(profiles[style])).not.toMatch(
      /--tw-|data-slot|undefined|NaN/,
    );
    expect(await compileComponents(source)).toEqual(generated[style]);
    expect(generated[style].rules).not.toMatch(
      /data-slot|data-state|data-open|data-closed|data-starting-style|data-ending-style|group\\\/|@property|@layer/,
    );
    expect(generated[style].globals).not.toMatch(
      /:root|--tw-animation-|@keyframes/,
    );
  });
}

test("profile changes update mapped values while unknown states require review", async () => {
  const source = await Bun.file("tests/fixtures/shadcn/style-nova.css").text();
  const before = await compileProfile(source);
  const changed = source
    .replace(/(\.cn-button-size-default\s*\{\s*@apply )h-8/, "$1h-9")
    .replace(
      /(\.cn-button\s*\{\s*@apply [^;]*?)focus-visible:ring-ring\/50/,
      "$1focus-visible:ring-ring/40",
    );
  const after = await compileProfile(changed);
  expect(after.profile.buttonHeights.default).toBe("2.25rem");
  expect(after.profile.buttonRings.focus).toContain("40%");
  expect(after.profile.checkboxRings).toEqual(before.profile.checkboxRings);
  expect(after.reviewHash).toBe(before.reviewHash);
  const unknown = changed.replace(
    ".cn-button {",
    ".cn-button {\n  color: red;",
  );
  await expect(compileProfile(unknown)).rejects.toThrow("Missing @apply");
  const unmapped = changed.replace(
    "hover:bg-primary/80",
    "hover:bg-primary/70",
  );
  expect((await compileProfile(unmapped)).reviewHash).not.toBe(
    before.reviewHash,
  );
});
