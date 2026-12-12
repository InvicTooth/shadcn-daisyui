import { expect, test } from "bun:test";
import { gzipSync, strToU8 } from "fflate";
import { config } from "../src/engine";
import { decodePreset, encodePreset } from "../src/presets";

test("presets retain applicable settings through codes, URLs and JSON", () => {
  const state = config({
    style: "vega",
    theme: "blue",
    rtl: true,
    pointer: true,
    name: "studio",
    locks: ["style"],
  });
  const code = encodePreset(state);
  for (const input of [
    code,
    `https://example.com/#preset=${code}`,
    `https://example.com/?preset=${code}`,
    JSON.stringify(state),
  ])
    expect(decodePreset(input)).toEqual(state);
});

test("legacy font settings are ignored and official presets remain supported", () => {
  const state = decodePreset(
    '{"style":"maia","font":"inter","locks":["font","style"]}',
  );
  expect(state.style).toBe("maia");
  expect(state).not.toHaveProperty("font");
  expect(state.locks).toEqual(["style"]);
  expect(decodePreset("b0")).toMatchObject({
    style: "nova",
    baseColor: "neutral",
    theme: "base",
    custom: null,
  });
});

test("presets reject excessive input and malformed payloads", () => {
  for (const input of [
    "x".repeat(250001),
    "dc1.invalid",
    "null",
    "{}",
    '{"name":"missing-style"}',
  ])
    expect(() => decodePreset(input)).toThrow();
});

test("shadcn preset indices stay independent of the Create default and display order", () => {
  expect(decodePreset("a28SiASx")).toMatchObject({
    style: "rhea",
    baseColor: "mauve",
    theme: "blue",
    radius: "large",
    menuAccent: "bold",
    menuColor: "inverted-translucent",
  });
  expect(decodePreset("bfYOm8pQe")).toMatchObject({
    style: "sera",
    baseColor: "taupe",
    theme: "base",
  });
  expect(decodePreset('{"style":"ui-sdk-vega"}').style).toBe("vega");
});

test("compressed presets reject overflow even when the truncated prefix is valid JSON", () => {
  const code = (size: number) => {
    const bytes = strToU8('{"style":"nova"}'.padEnd(size));
    return `dc1.${Buffer.from(gzipSync(bytes)).toString("base64url")}`;
  };
  expect(decodePreset(code(250000)).style).toBe("nova");
  expect(() => decodePreset(code(250001))).toThrow("error.presetSize");
  expect(() => decodePreset("가".repeat(84000))).toThrow("error.presetSize");
});
