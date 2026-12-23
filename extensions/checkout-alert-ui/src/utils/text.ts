/**
 * Shortens text to fit a number of lines, breaking between words. Checkout
 * components have no line clamp, so `perLine` must match the layout's width.
 */
export function clampLines(text: string, perLine: number, maxLines = 1) {
  const cut = (line: string) =>
    `${line.slice(0, perLine - 1).trimEnd()}…`;
  const lines: string[] = [];
  let line = "";

  for (const word of text.trim().split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;

    if (next.length <= perLine) {
      line = next;
    } else if (line && word.length <= perLine && lines.length + 1 < maxLines) {
      lines.push(line);
      line = word;
    } else {
      return [...lines, cut(next)].join(" ");
    }
  }

  return [...lines, line].join(" ");
}
