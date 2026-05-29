export function splitReaderParagraphs(text: string) {
  return text
    .split(/\n{2,}|\n(?=\s{2,})/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}
