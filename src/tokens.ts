// Common roles use daisyUI variables; only roles without an equivalent are extended.
export const TOKEN_VARIABLES: Record<string, string> = {
  background: "--color-base-100",
  foreground: "--color-base-content",
  muted: "--color-base-200",
  primary: "--color-primary",
  "primary-foreground": "--color-primary-content",
  secondary: "--color-secondary",
  "secondary-foreground": "--color-secondary-content",
  accent: "--color-accent",
  "accent-foreground": "--color-accent-content",
  destructive: "--color-error",
  card: "--sc-card",
  "card-foreground": "--sc-card-foreground",
  popover: "--sc-popover",
  "popover-foreground": "--sc-popover-foreground",
  "muted-foreground": "--sc-muted-foreground",
  border: "--sc-border",
  input: "--sc-input",
  ring: "--sc-ring",
  radius: "--sc-radius",
};

export const token = (name: string) => `var(${TOKEN_VARIABLES[name]})`;
