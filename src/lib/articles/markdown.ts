export type MarkdownInlineToken =
  | { type: "text"; text: string }
  | { type: "bold"; children: MarkdownInlineToken[] }
  | { type: "italic"; children: MarkdownInlineToken[] }
  | { type: "link"; label: string; href: string; external: boolean }
  | { type: "image"; alt: string; src: string };

export type MarkdownBlock =
  | { type: "heading"; level: 2 | 3; children: MarkdownInlineToken[] }
  | { type: "paragraph"; children: MarkdownInlineToken[] }
  | { type: "ul"; items: MarkdownInlineToken[][] }
  | { type: "ol"; items: MarkdownInlineToken[][] }
  | { type: "blockquote"; children: MarkdownInlineToken[] }
  | { type: "image"; alt: string; src: string };

export interface SanitizedLinkResult {
  href: string;
  external: boolean;
}

/**
 * Allows ONLY safe link protocols: https://, mailto:, tel:, or single-slash internal paths.
 * Explicitly blocks http:, javascript:, data:, vbscript:, and protocol-relative // URLs.
 */
export function sanitizeMarkdownHref(
  rawUrl: string
): SanitizedLinkResult | null {
  if (typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 1000) return null;

  // Reject control characters and whitespace tricks (e.g. "java\nscript:")
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return null;

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return { href: trimmed, external: false };
  }

  const lower = trimmed.toLowerCase();
  if (lower.startsWith("mailto:")) {
    const addr = trimmed.slice(7).trim();
    if (!addr || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(addr)) return null;
    return { href: `mailto:${addr}`, external: false };
  }

  if (lower.startsWith("tel:")) {
    const phone = trimmed.slice(4).trim();
    if (!phone || !/^[+\d()\s-]{4,30}$/.test(phone)) return null;
    return { href: `tel:${phone.replace(/\s+/g, "")}`, external: false };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") {
      return { href: parsed.toString(), external: true };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Allows ONLY https:// image URLs or safe single-slash internal paths.
 */
export function sanitizeMarkdownImageUrl(rawUrl: string): string | null {
  if (typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 1000) return null;
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return null;

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function findMatchingClosingBracket(text: string, openIdx: number): number {
  let depth = 0;
  for (let i = openIdx; i < text.length; i++) {
    if (text[i] === "[") depth++;
    else if (text[i] === "]") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function findClosingParen(text: string, openIdx: number): number {
  let depth = 0;
  for (let i = openIdx; i < text.length; i++) {
    if (text[i] === "(") depth++;
    else if (text[i] === ")") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * Hand-written inline parser for **bold**, *italic*, [links](url), and ![images](url).
 * Zero raw HTML evaluation: any HTML tags are treated strictly as literal text.
 */
export function parseInlineMarkdown(
  input: string,
  depth = 0
): MarkdownInlineToken[] {
  if (!input) return [];
  if (depth > 4) return [{ type: "text", text: input }];

  const tokens: MarkdownInlineToken[] = [];
  let buffer = "";
  let i = 0;

  const flushText = () => {
    if (buffer) {
      tokens.push({ type: "text", text: buffer });
      buffer = "";
    }
  };

  while (i < input.length) {
    const ch = input[i];

    // Escaped punctuation \* \[ \! etc.
    if (ch === "\\" && i + 1 < input.length) {
      buffer += input[i + 1];
      i += 2;
      continue;
    }

    // Inline image: ![alt](url)
    if (ch === "!" && input[i + 1] === "[") {
      const closeBracket = findMatchingClosingBracket(input, i + 1);
      if (closeBracket !== -1 && input[closeBracket + 1] === "(") {
        const closeParen = findClosingParen(input, closeBracket + 1);
        if (closeParen !== -1) {
          const alt = input.slice(i + 2, closeBracket).trim();
          const rawSrc = input.slice(closeBracket + 2, closeParen).trim();
          const cleanSrc = sanitizeMarkdownImageUrl(rawSrc);
          if (cleanSrc) {
            flushText();
            tokens.push({ type: "image", alt, src: cleanSrc });
            i = closeParen + 1;
            continue;
          }
          // Rejected unsafe image URL: render visible alt text safely without active link
          flushText();
          tokens.push({ type: "text", text: alt || "" });
          i = closeParen + 1;
          continue;
        }
      }
    }

    // Link: [label](url)
    if (ch === "[") {
      const closeBracket = findMatchingClosingBracket(input, i);
      if (closeBracket !== -1 && input[closeBracket + 1] === "(") {
        const closeParen = findClosingParen(input, closeBracket + 1);
        if (closeParen !== -1) {
          const label = input.slice(i + 1, closeBracket);
          const rawHref = input.slice(closeBracket + 2, closeParen).trim();
          const cleanLink = sanitizeMarkdownHref(rawHref);
          if (cleanLink) {
            flushText();
            tokens.push({
              type: "link",
              label: label || cleanLink.href,
              href: cleanLink.href,
              external: cleanLink.external,
            });
            i = closeParen + 1;
            continue;
          }
          // Rejected unsafe link (e.g. javascript:): degrade safely to plain text label
          flushText();
          tokens.push({ type: "text", text: label });
          i = closeParen + 1;
          continue;
        }
      }
    }

    // Bold: **text**
    if (ch === "*" && input[i + 1] === "*") {
      const closeIdx = input.indexOf("**", i + 2);
      if (closeIdx > i + 2) {
        const inner = input.slice(i + 2, closeIdx);
        flushText();
        tokens.push({
          type: "bold",
          children: parseInlineMarkdown(inner, depth + 1),
        });
        i = closeIdx + 2;
        continue;
      }
    }

    // Italic: *text* (avoid matching ** or space immediately after opening *)
    if (ch === "*" && input[i + 1] !== "*" && input[i + 1] !== " ") {
      let closeIdx = -1;
      for (let j = i + 1; j < input.length; j++) {
        if (input[j] === "*" && input[j + 1] !== "*" && input[j - 1] !== " ") {
          closeIdx = j;
          break;
        }
      }
      if (closeIdx > i + 1) {
        const inner = input.slice(i + 1, closeIdx);
        flushText();
        tokens.push({
          type: "italic",
          children: parseInlineMarkdown(inner, depth + 1),
        });
        i = closeIdx + 1;
        continue;
      }
    }

    buffer += ch;
    i++;
  }

  flushText();
  return tokens;
}

const STANDALONE_IMAGE_RE = /^!\[([^\]]*)\]\(([^)\s]+)\)$/;

/**
 * Hand-written safe block Markdown parser supporting:
 * - Headings: ## and ### (single # maps cleanly to ## to preserve single H1 on article page)
 * - Unordered lists (- or *)
 * - Ordered lists (1. 2. ...)
 * - Blockquotes (>)
 * - Standalone images (![alt](url))
 * - Paragraphs with inline bold, italic, links, and inline images
 * Raw HTML is NEVER parsed or executed; all HTML tags remain harmless literal text.
 */
export function parseArticleMarkdown(markdown: string): MarkdownBlock[] {
  if (!markdown || typeof markdown !== "string") return [];

  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Heading: #, ##, ###
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level: 2 | 3 = headingMatch[1].length >= 3 ? 3 : 2;
      blocks.push({
        type: "heading",
        level,
        children: parseInlineMarkdown(headingMatch[2].trim()),
      });
      i++;
      continue;
    }

    // Standalone image block
    const imgMatch = trimmed.match(STANDALONE_IMAGE_RE);
    if (imgMatch) {
      const cleanSrc = sanitizeMarkdownImageUrl(imgMatch[2]);
      if (cleanSrc) {
        blocks.push({
          type: "image",
          alt: imgMatch[1].trim(),
          src: cleanSrc,
        });
      }
      i++;
      continue;
    }

    // Blockquote (> ...)
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length) {
        const qTrim = lines[i].trim();
        if (!qTrim.startsWith(">")) break;
        quoteLines.push(qTrim.replace(/^>\s?/, ""));
        i++;
      }
      const joined = quoteLines.join(" ").trim();
      if (joined) {
        blocks.push({
          type: "blockquote",
          children: parseInlineMarkdown(joined),
        });
      }
      continue;
    }

    // Unordered list (- or * followed by space)
    if (/^[-*]\s+/.test(trimmed)) {
      const items: MarkdownInlineToken[][] = [];
      while (i < lines.length) {
        const lTrim = lines[i].trim();
        const itemMatch = lTrim.match(/^[-*]\s+(.+)$/);
        if (!itemMatch) break;
        items.push(parseInlineMarkdown(itemMatch[1].trim()));
        i++;
      }
      if (items.length > 0) {
        blocks.push({ type: "ul", items });
      }
      continue;
    }

    // Ordered list (1. 2. ...)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: MarkdownInlineToken[][] = [];
      while (i < lines.length) {
        const lTrim = lines[i].trim();
        const itemMatch = lTrim.match(/^\d+\.\s+(.+)$/);
        if (!itemMatch) break;
        items.push(parseInlineMarkdown(itemMatch[1].trim()));
        i++;
      }
      if (items.length > 0) {
        blocks.push({ type: "ol", items });
      }
      continue;
    }

    // Paragraph (coalesces consecutive plain lines until blank line or block starter)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const pTrim = lines[i].trim();
      if (
        !pTrim ||
        /^(#{1,3})\s+/.test(pTrim) ||
        pTrim.startsWith(">") ||
        /^[-*]\s+/.test(pTrim) ||
        /^\d+\.\s+/.test(pTrim) ||
        STANDALONE_IMAGE_RE.test(pTrim)
      ) {
        break;
      }
      paraLines.push(pTrim);
      i++;
    }
    const paraText = paraLines.join(" ").trim();
    if (paraText) {
      blocks.push({
        type: "paragraph",
        children: parseInlineMarkdown(paraText),
      });
    }
  }

  return blocks;
}

/**
 * Strips Markdown punctuation into readable plain text (used for auto-excerpts & SEO descriptions).
 */
export function markdownToPlainText(markdown: string): string {
  if (!markdown) return "";
  return markdown
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^>\s?/gm, "")
    .replace(/^[-*]\s+/gm, "")
    .replace(/^\d+\.\s+/gm, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}
