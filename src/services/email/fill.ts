/** Fills {placeholder} and {*placeholder} tokens with plain text values. */
export function fillText(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{\*?(\w+)\}/g, (_match, key: string) => String(vars[key] ?? ""));
}
