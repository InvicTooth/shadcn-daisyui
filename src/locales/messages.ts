import type korean from "./ko-KR.json";

export type MessageKey = keyof typeof korean;
export type Message = Readonly<{
  key: MessageKey;
  values?: Readonly<Record<string, string | number>>;
}>;
export type TextMessage = Message | MessageKey;

// Like fq4, retain the key and arguments so active errors can change language.
export class LocalizedError extends Error {
  readonly detail: Message;
  constructor(key: MessageKey, values?: Message["values"]) {
    super(key);
    this.detail = { key, values };
  }
}
export function describeError(error: unknown): Message {
  if (error instanceof LocalizedError) return error.detail;
  if (error instanceof SyntaxError) return { key: "error.presetFormat" };
  return {
    key: "error.detail",
    values: { detail: error instanceof Error ? error.message : String(error) },
  };
}
