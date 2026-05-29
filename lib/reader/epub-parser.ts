import { posix as path } from "node:path";
import { inflateRawSync } from "node:zlib";
import { buildParsedChapter, normalizeTxt, parseTxtChapters } from "./parser";
import type { ParseResult, ParsedChapter } from "./types";

interface ZipEntry {
  name: string;
  method: number;
  compressedSize: number;
  localHeaderOffset: number;
}

interface EpubDocument {
  href: string;
  title: string;
  text: string;
}

const textDecoder = new TextDecoder("utf-8");

export function parseEpubChapters(buffer: Buffer): ParseResult {
  const entries = readZipEntries(buffer);
  const files = new Map<string, Buffer>();

  entries.forEach((entry) => {
    if (!entry.name.endsWith("/")) {
      files.set(normalizePath(entry.name), extractEntry(buffer, entry));
    }
  });

  const documents = readSpineDocuments(files);

  if (documents.length === 0) {
    throw new Error("No readable XHTML/HTML content was found in this EPUB.");
  }

  const chapters = documents
    .map((document, index) =>
      buildParsedChapter(
        index + 1,
        document.title || `Chapter ${index + 1}`,
        document.text
      )
    )
    .filter((chapter) => chapter.original_text.length > 0);

  if (chapters.length > 1) {
    return buildParseResult(chapters, documents.length, []);
  }

  const singleText = chapters[0]?.original_text ?? documents[0]?.text ?? "";
  const txtResult = parseTxtChapters(singleText);

  return {
    ...txtResult,
    parserWarnings: [
      "EPUB spine had a single readable document, so TXT-style chapter detection was used.",
      ...txtResult.parserWarnings,
    ],
  };
}

function readZipEntries(buffer: Buffer): ZipEntry[] {
  const eocdOffset = findEndOfCentralDirectory(buffer);
  const centralDirectoryOffset = buffer.readUInt32LE(eocdOffset + 16);
  const totalEntries = buffer.readUInt16LE(eocdOffset + 10);
  const entries: ZipEntry[] = [];
  let cursor = centralDirectoryOffset;

  for (let index = 0; index < totalEntries; index += 1) {
    if (buffer.readUInt32LE(cursor) !== 0x02014b50) {
      throw new Error("Invalid EPUB archive central directory.");
    }

    const method = buffer.readUInt16LE(cursor + 10);
    const compressedSize = buffer.readUInt32LE(cursor + 20);
    const fileNameLength = buffer.readUInt16LE(cursor + 28);
    const extraLength = buffer.readUInt16LE(cursor + 30);
    const commentLength = buffer.readUInt16LE(cursor + 32);
    const localHeaderOffset = buffer.readUInt32LE(cursor + 42);
    const name = textDecoder.decode(
      buffer.subarray(cursor + 46, cursor + 46 + fileNameLength)
    );

    entries.push({
      name,
      method,
      compressedSize,
      localHeaderOffset,
    });

    cursor += 46 + fileNameLength + extraLength + commentLength;
  }

  return entries;
}

function findEndOfCentralDirectory(buffer: Buffer) {
  const minimumOffset = Math.max(0, buffer.length - 65_557);

  for (let offset = buffer.length - 22; offset >= minimumOffset; offset -= 1) {
    if (buffer.readUInt32LE(offset) === 0x06054b50) return offset;
  }

  throw new Error("Invalid EPUB archive: missing ZIP directory.");
}

function extractEntry(buffer: Buffer, entry: ZipEntry) {
  const cursor = entry.localHeaderOffset;

  if (buffer.readUInt32LE(cursor) !== 0x04034b50) {
    throw new Error(`Invalid EPUB entry header: ${entry.name}`);
  }

  const fileNameLength = buffer.readUInt16LE(cursor + 26);
  const extraLength = buffer.readUInt16LE(cursor + 28);
  const dataStart = cursor + 30 + fileNameLength + extraLength;
  const compressed = buffer.subarray(
    dataStart,
    dataStart + entry.compressedSize
  );

  if (entry.method === 0) return Buffer.from(compressed);
  if (entry.method === 8) return inflateRawSync(compressed);

  throw new Error(`Unsupported EPUB compression method: ${entry.method}`);
}

function readSpineDocuments(files: Map<string, Buffer>): EpubDocument[] {
  const container = readTextFile(files, "META-INF/container.xml");
  const rootfilePath = container ? extractRootfilePath(container) : null;

  if (!rootfilePath) return fallbackHtmlDocuments(files);

  const opf = readTextFile(files, rootfilePath);
  if (!opf) return fallbackHtmlDocuments(files);

  const base = path.dirname(rootfilePath);
  const manifest = parseManifest(opf);
  const spine = parseSpine(opf);
  const spineHrefs = spine
    .map((idref) => manifest.get(idref))
    .filter((item): item is string => Boolean(item))
    .map((href) => normalizePath(path.join(base, decodeXml(href))));

  const documents = spineHrefs
    .map((href) => readEpubDocument(files, href))
    .filter((document): document is EpubDocument => Boolean(document));

  return documents.length > 0 ? documents : fallbackHtmlDocuments(files);
}

function fallbackHtmlDocuments(files: Map<string, Buffer>): EpubDocument[] {
  return [...files.keys()]
    .filter((name) => /\.(xhtml|html|htm)$/i.test(name))
    .sort((a, b) => a.localeCompare(b))
    .map((name) => readEpubDocument(files, name))
    .filter((document): document is EpubDocument => Boolean(document));
}

function readEpubDocument(
  files: Map<string, Buffer>,
  href: string
): EpubDocument | null {
  const html = readTextFile(files, href);
  if (!html) return null;

  const text = htmlToText(html);
  if (!text.trim()) return null;

  return {
    href,
    title: extractDocumentTitle(html) || titleFromHref(href),
    text,
  };
}

function readTextFile(files: Map<string, Buffer>, filePath: string) {
  const file = files.get(normalizePath(filePath));
  return file ? textDecoder.decode(file) : null;
}

function extractRootfilePath(containerXml: string) {
  return (
    containerXml.match(/<rootfile\b[^>]*full-path=["']([^"']+)["']/i)?.[1] ??
    null
  );
}

function parseManifest(opf: string) {
  const manifest = new Map<string, string>();
  const itemPattern = /<item\b([^>]+)>/gi;
  let match: RegExpExecArray | null;

  while ((match = itemPattern.exec(opf))) {
    const attributes = parseAttributes(match[1] ?? "");
    const id = attributes.get("id");
    const href = attributes.get("href");
    const mediaType = attributes.get("media-type") ?? "";

    if (id && href && /html|xhtml|xml/i.test(mediaType)) {
      manifest.set(id, href);
    }
  }

  return manifest;
}

function parseSpine(opf: string) {
  const spine: string[] = [];
  const itemRefPattern = /<itemref\b([^>]+)>/gi;
  let match: RegExpExecArray | null;

  while ((match = itemRefPattern.exec(opf))) {
    const attributes = parseAttributes(match[1] ?? "");
    const idref = attributes.get("idref");
    if (idref) spine.push(idref);
  }

  return spine;
}

function parseAttributes(source: string) {
  const attributes = new Map<string, string>();
  const pattern = /([\w:.-]+)\s*=\s*(["'])(.*?)\2/g;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(source))) {
    attributes.set(match[1].toLowerCase(), match[3]);
  }

  return attributes;
}

function htmlToText(html: string) {
  const withoutHead = html
    .replace(/<head[\s\S]*?<\/head>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "");

  const withBreaks = withoutHead
    .replace(
      /<\/?(?:p|div|section|article|blockquote|h[1-6]|li|tr|br)\b[^>]*>/gi,
      "\n"
    )
    .replace(/<[^>]+>/g, " ");

  return normalizeTxt(decodeXml(withBreaks).replace(/[ \t]+/g, " "));
}

function extractDocumentTitle(html: string) {
  const match =
    html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i) ??
    html.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i) ??
    html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);

  if (!match?.[1]) return "";
  return htmlToText(match[1]).split("\n")[0]?.trim() ?? "";
}

function titleFromHref(href: string) {
  const base = path.basename(href).replace(/\.(xhtml|html|htm)$/i, "");
  return base.replace(/[-_]+/g, " ").trim();
}

function decodeXml(value: string) {
  return value
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCodePoint(Number(code))
    )
    .replace(/&#x([\da-f]+);/gi, (_, code: string) =>
      String.fromCodePoint(parseInt(code, 16))
    )
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'");
}

function normalizePath(filePath: string) {
  return filePath.replace(/^\/+/, "").replace(/\\/g, "/");
}

function buildParseResult(
  chapters: ParsedChapter[],
  recognizedHeadings: number,
  parserWarnings: string[]
): ParseResult {
  return {
    chapters,
    charCount: chapters.reduce(
      (total, chapter) => total + chapter.original_char_count,
      0
    ),
    recognizedHeadings,
    parserWarnings,
  };
}
