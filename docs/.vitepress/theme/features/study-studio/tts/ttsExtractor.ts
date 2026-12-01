import type { TtsBlock } from "../types";

export function normalizeReadableText(raw: string): string {
  return raw.replace(/\s+/g, " ").trim();
}

export function splitLongSpeechChunks(text: string, maxLen = 210): string[] {
  const clean = normalizeReadableText(text);
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const sentences = clean.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    if (!current) {
      current = sentence;
    } else if (current.length + 1 + sentence.length <= maxLen) {
      current = `${current} ${sentence}`;
    } else {
      chunks.push(current);
      current = sentence;
    }
  }
  if (current) chunks.push(current);

  const bounded: string[] = [];
  for (const chunk of chunks) {
    if (chunk.length <= maxLen) {
      bounded.push(chunk);
    } else {
      let idx = 0;
      while (idx < chunk.length) {
        bounded.push(chunk.slice(idx, idx + maxLen).trim());
        idx += maxLen;
      }
    }
  }
  return bounded;
}

export interface SimpleDomNodeLike {
  tagName?: string;
  textContent?: string | null;
  classList?: { contains: (cls: string) => boolean };
  closest?: (selector: string) => unknown;
}

export function extractBlocksFromElements(
  elements: SimpleDomNodeLike[],
  options: {
    skipCodeBlocks: boolean;
    codeCue: string;
  }
): TtsBlock[] {
  const blocks: TtsBlock[] = [];
  let index = 0;

  for (const el of elements) {
    const tag = (el.tagName ?? "").toLowerCase();
    if (!tag) continue;
    if (el.closest?.(".vp-raw, .mermaid-container, [aria-hidden='true']")) {
      continue;
    }

    if (tag === "pre") {
      if (options.skipCodeBlocks) {
        blocks.push({
          index,
          text: options.codeCue,
          tagName: tag,
          isCodeCue: true,
        });
        index += 1;
      } else {
        const text = normalizeReadableText(el.textContent ?? "");
        if (text) {
          blocks.push({ index, text, tagName: tag });
          index += 1;
        }
      }
      continue;
    }

    const text = normalizeReadableText(el.textContent ?? "");
    if (!text) continue;
    blocks.push({ index, text, tagName: tag });
    index += 1;
  }

  return blocks;
}

export function pickPreferredVoice<T extends { lang: string; name: string }>(
  voices: T[],
  locale: "id" | "en",
  preferredName?: string | null
): T | null {
  if (voices.length === 0) return null;
  if (preferredName) {
    const exact = voices.find((v) => v.name === preferredName);
    if (exact) return exact;
  }
  const targetPrefix = locale === "id" ? "id" : "en";
  return (
    voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix)) ??
    voices[0]
  );
}
