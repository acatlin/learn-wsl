/** Small, pure text helpers. No DOM, so the tests can run them in Node. */

/** Count words the way a reader would: runs of non-space characters. */
export function wordCount(text: string): number {
  const trimmed = text.trim();
  return trimmed === "" ? 0 : trimmed.split(/\s+/).length;
}

/**
 * Tidy a typed command before checking it:
 * drop a pasted prompt ("$ " or "PS C:\> "), trim, and collapse runs of spaces.
 */
export function normalizeCommand(input: string): string {
  return input
    .replace(/\u00a0/g, " ")
    .trim()
    .replace(/^PS [^>]*>\s*/, "")
    .replace(/^[$#]\s+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Escape text for safe insertion into HTML. */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
