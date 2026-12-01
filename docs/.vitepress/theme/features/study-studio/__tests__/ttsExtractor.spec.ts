import { describe, expect, it } from "vitest";
import {
  extractBlocksFromElements,
  pickPreferredVoice,
  splitLongSpeechChunks,
} from "../tts/ttsExtractor";

describe("tts article extraction & voice matching", () => {
  it("skips raw widgets & mermaid nodes while summarizing <pre> code blocks when enabled", () => {
    const nodes = [
      { tagName: "H1", textContent: "  VLAN   Concept  " },
      {
        tagName: "DIV",
        textContent: "Mermaid SVG noise",
        closest: (sel: string) => (sel.includes(".mermaid-container") ? {} : null),
      },
      {
        tagName: "SECTION",
        textContent: "VLSM table raw UI",
        closest: (sel: string) => (sel.includes(".vp-raw") ? {} : null),
      },
      { tagName: "PRE", textContent: "switch(config)# vlan 10" },
      { tagName: "P", textContent: "VLAN memisahkan broadcast domain." },
    ];

    const blocks = extractBlocksFromElements(nodes, {
      skipCodeBlocks: true,
      codeCue: "Blok perintah konfigurasi.",
    });

    expect(blocks.map((b) => b.text)).toEqual([
      "VLAN Concept",
      "Blok perintah konfigurasi.",
      "VLAN memisahkan broadcast domain.",
    ]);
    expect(blocks[1].isCodeCue).toBe(true);
  });

  it("splits long prose paragraphs into bounded chunks <= maxLen", () => {
    const longParagraph =
      "Virtual LAN membagi satu switch fisik menjadi beberapa segmen broadcast logis. " +
      "Setiap segmen membutuhkan subnet IP sendiri agar perangkat tetap terisolasi. " +
      "Untuk komunikasi antar VLAN, administrator menggunakan Router-on-a-Stick atau switch Layer 3.";
    const chunks = splitLongSpeechChunks(longParagraph, 120);
    expect(chunks.length).toBeGreaterThanOrEqual(2);
    for (const chunk of chunks) {
      expect(chunk.length).toBeLessThanOrEqual(120);
    }
  });

  it("matches Indonesian voices on id locale and English voices on en locale", () => {
    const voices = [
      { lang: "en-US", name: "English US" },
      { lang: "id-ID", name: "Indonesian ID" },
    ];
    expect(pickPreferredVoice(voices, "id")?.name).toBe("Indonesian ID");
    expect(pickPreferredVoice(voices, "en")?.name).toBe("English US");
  });
});
