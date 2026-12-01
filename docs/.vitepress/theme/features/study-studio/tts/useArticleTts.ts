import { onMounted, ref } from "vue";
import {
  extractBlocksFromElements,
  pickPreferredVoice,
  splitLongSpeechChunks,
} from "./ttsExtractor";
import { useStudyStudioI18n } from "../composables/useStudyStudioI18n";
import type { TtsBlock } from "../types";

export type TtsStatus = "idle" | "speaking" | "paused";

const status = ref<TtsStatus>("idle");
const blocks = ref<TtsBlock[]>([]);
const currentBlockIndex = ref(0);
const rate = ref(1.0);
const skipCodeBlocks = ref(true);
const availableVoices = ref<SpeechSynthesisVoice[]>([]);
const preferredVoiceName = ref<string>("");
const isSupported = ref(false);

let activeRunToken = 0;
let highlightedEl: Element | null = null;
let voicesBound = false;

function clearActiveHighlight() {
  if (highlightedEl) {
    highlightedEl.removeAttribute("data-tts-active");
    highlightedEl = null;
  }
}

function setActiveHighlight(el?: Element) {
  clearActiveHighlight();
  if (el && typeof el.setAttribute === "function") {
    el.setAttribute("data-tts-active", "true");
    highlightedEl = el;
    if (typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
    }
  }
}

function loadBrowserVoices() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const list = window.speechSynthesis.getVoices();
  if (list.length > 0) {
    availableVoices.value = list;
  }
}

export function useArticleTts() {
  const { locale, t } = useStudyStudioI18n();

  onMounted(() => {
    const supported =
      typeof window !== "undefined" && "speechSynthesis" in window;
    isSupported.value = supported;
    if (!supported) return;
    loadBrowserVoices();
    if (!voicesBound && "onvoiceschanged" in window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadBrowserVoices;
      voicesBound = true;
    }
  });

  function collectPageBlocks(): TtsBlock[] {
    if (typeof document === "undefined") return [];
    const docRoot = document.querySelector(".vp-doc");
    if (!docRoot) return [];
    const candidates = Array.from(
      docRoot.querySelectorAll("h1, h2, h3, h4, p, li, blockquote, pre")
    );
    const extracted = extractBlocksFromElements(candidates, {
      skipCodeBlocks: skipCodeBlocks.value,
      codeCue: t.value.tts.codeCue,
    });

    // Re-attach corresponding DOM elements so active paragraph highlighting works seamlessly
    const validElements = candidates.filter((el) => {
      if (el.closest(".vp-raw, .mermaid-container, [aria-hidden='true']")) {
        return false;
      }
      const tag = el.tagName.toLowerCase();
      if (tag === "pre") {
        return skipCodeBlocks.value || (el.textContent?.trim().length ?? 0) > 0;
      }
      return (el.textContent?.trim().length ?? 0) > 0;
    });

    return extracted.map((block, idx) => ({
      ...block,
      element: validElements[idx],
    }));
  }

  function stop() {
    activeRunToken += 1;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    clearActiveHighlight();
    status.value = "idle";
    currentBlockIndex.value = 0;
  }

  function speakFromIndex(startIdx: number, runToken: number) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (runToken !== activeRunToken) return;

    const currentBlocks = blocks.value;
    if (startIdx < 0 || startIdx >= currentBlocks.length) {
      stop();
      return;
    }

    currentBlockIndex.value = startIdx;
    const block = currentBlocks[startIdx];
    setActiveHighlight(block.element);

    const chunks = splitLongSpeechChunks(block.text, 210);
    if (chunks.length === 0) {
      speakFromIndex(startIdx + 1, runToken);
      return;
    }

    const chosenVoice = pickPreferredVoice(
      availableVoices.value,
      locale.value,
      preferredVoiceName.value || null
    );

    let chunkCursor = 0;

    const speakNextChunk = () => {
      if (runToken !== activeRunToken) return;
      if (chunkCursor >= chunks.length) {
        speakFromIndex(startIdx + 1, runToken);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(chunks[chunkCursor]);
      if (chosenVoice) {
        utterance.voice = chosenVoice;
        utterance.lang = chosenVoice.lang;
      } else {
        utterance.lang = locale.value === "id" ? "id-ID" : "en-US";
      }
      utterance.rate = rate.value;

      utterance.onend = () => {
        chunkCursor += 1;
        speakNextChunk();
      };
      utterance.onerror = () => {
        if (runToken === activeRunToken) {
          stop();
        }
      };

      window.speechSynthesis.speak(utterance);
    };

    speakNextChunk();
  }

  function startArticleSpeech(startIdx = 0) {
    if (!isSupported.value) return;
    stop();
    const extracted = collectPageBlocks();
    if (extracted.length === 0) return;

    blocks.value = extracted;
    status.value = "speaking";
    const clampedIdx = Math.max(0, Math.min(extracted.length - 1, startIdx));
    speakFromIndex(clampedIdx, activeRunToken);
  }

  function pauseOrResume() {
    if (!isSupported.value) return;
    if (status.value === "speaking") {
      window.speechSynthesis.pause();
      status.value = "paused";
    } else if (status.value === "paused") {
      window.speechSynthesis.resume();
      status.value = "speaking";
    } else {
      startArticleSpeech(0);
    }
  }

  function nextBlock() {
    if (blocks.value.length === 0) return;
    const nextIdx = Math.min(blocks.value.length - 1, currentBlockIndex.value + 1);
    activeRunToken += 1;
    window.speechSynthesis.cancel();
    status.value = "speaking";
    speakFromIndex(nextIdx, activeRunToken);
  }

  function prevBlock() {
    if (blocks.value.length === 0) return;
    const prevIdx = Math.max(0, currentBlockIndex.value - 1);
    activeRunToken += 1;
    window.speechSynthesis.cancel();
    status.value = "speaking";
    speakFromIndex(prevIdx, activeRunToken);
  }

  function setRate(nextRate: number) {
    rate.value = Math.max(0.75, Math.min(1.75, nextRate));
    if (status.value === "speaking") {
      const idx = currentBlockIndex.value;
      activeRunToken += 1;
      window.speechSynthesis.cancel();
      speakFromIndex(idx, activeRunToken);
    }
  }

  function setPreferredVoice(name: string) {
    preferredVoiceName.value = name;
  }

  function toggleSkipCodeBlocks() {
    skipCodeBlocks.value = !skipCodeBlocks.value;
  }

  return {
    status,
    blocks,
    currentBlockIndex,
    rate,
    skipCodeBlocks,
    availableVoices,
    preferredVoiceName,
    isSupported,
    startArticleSpeech,
    pauseOrResume,
    stop,
    nextBlock,
    prevBlock,
    setRate,
    setPreferredVoice,
    toggleSkipCodeBlocks,
  };
}
