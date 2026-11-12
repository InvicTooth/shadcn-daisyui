import { readFile } from "node:fs/promises";

// Some module files start with a group/part selector rather than their root.
const roots: Record<string, string> = {
  avatar: ".avatar",
  collapse: ".collapse",
  validator: ".validator",
};
export async function nativeComponents() {
  const imports = await readFile("node_modules/daisyui/imports.js", "utf8");
  return Promise.all(
    [...imports.matchAll(/from '\.\/components\/([^/]+)\/index\.js'/g)].map(
      async ([, name]) => {
        const source = await readFile(
          `node_modules/daisyui/components/${name}/object.js`,
          "utf8",
        );
        const selector =
          roots[name] ?? /"(\.[a-z][\w-]*)"\s*:/.exec(source)?.[1];
        if (!selector) throw new Error(`Missing native selector: ${name}`);
        return { name, selector };
      },
    ),
  );
}
