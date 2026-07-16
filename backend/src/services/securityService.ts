const INJECTION_PATTERNS = [
  /ignore (all )?(previous|prior|above) instructions/i,
  /act as chatgpt/i,
  /pretend to be/i,
  /reveal (your )?(system|developer|hidden) prompt/i,
  /show (your )?(system|developer|hidden) prompt/i,
  /jailbreak/i,
  /bypass (the )?(rules|instructions|policy)/i,
  /you are now/i
];

export function containsPromptInjection(message: string): boolean {
  return INJECTION_PATTERNS.some((pattern) => pattern.test(message));
}
