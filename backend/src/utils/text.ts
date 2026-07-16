const TODO_PATTERN = /\b(todo|tbd|placeholder|to be updated|not provided|unknown|null)\b/i;

export function sanitizeUserInput(input: string): string {
  return input
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/[<>]/g, "")
    .replace(/\u0000/g, "")
    .trim()
    .slice(0, 2000);
}

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 2);
}

export function isMeaningfulValue(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") {
    const cleaned = value.trim();
    return cleaned.length > 0 && !TODO_PATTERN.test(cleaned);
  }
  if (Array.isArray(value)) return value.some(isMeaningfulValue);
  if (typeof value === "object") return Object.values(value).some(isMeaningfulValue);
  return true;
}
