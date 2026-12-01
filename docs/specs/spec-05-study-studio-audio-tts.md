# SPEC-05: Unified Study Studio — Lo-Fi Study Music Player & Text-to-Voice Article Reader

> **Status:** Completed & Verified (`pnpm test` + `pnpm docs:build` + Live Browser QA)  
> **Scope:** `docs/.vitepress/theme/features/study-studio/` (`lofi/`, `tts/`, Unified Launcher + Persistent Mini-Dock), `docs/.vitepress/theme/index.ts` (`DefaultTheme.Layout` slots `#nav-bar-content-after`, `#nav-screen-content-after`, `#doc-before`, `#layout-bottom`).

---

## 1. Objective

### Problem Statement
Studying computer networking guides, long subnetting walkthroughs, and multi-step vendor labs takes sustained concentration. Meanwhile, crowding VitePress's top navigation bar with separate controls for Themes, Fonts, Audio, and Text-to-Speech causes navbar overflow (`VPNavBarExtra` collapse). Users need:
1. A persistent **Lo-Fi Study Music Player** that keeps playing seamlessly while navigating between documentation pages.
2. An intelligent **Text-to-Voice (TTS) Reader** that reads Indonesian (`/`) and English (`/en/`) documentation naturally while skipping noisy raw router config dumps and SVG diagram markup.
3. A single cohesive **Study Studio** control surface integrating **Themes + Fonts (`SPEC-04`)**, **Lo-Fi Audio + Pomodoro Focus Timer**, and **TTS Quick Controls** without cluttering the navbar.

### Goal
Build a zero-dependency **Study Studio Suite** under `docs/.vitepress/theme/features/study-studio/`:
1. **Unified Study Studio Control (`StudyStudioLauncher.vue`) + Persistent Dock (`StudyMiniDock.vue`):**
   - One compact navbar icon/pill button (`Studio` / `Study Studio`) + mobile drawer section housing quick tabs:
     - **Tampilan (`Appearance`)**: Theme presets + Reading Font/Scale pickers (`SPEC-04`).
     - **Musik Lo-Fi (`Lo-Fi`)**: Playable song list, ambient mixer, volume, loop/shuffle, & Pomodoro study timer.
     - **Baca Suara (`Voice TTS`)**: Voice selector, reading speed, play/pause/skip controls.
   - Collapsible floating **Bottom Mini-Dock** appears unobtrusively when Lo-Fi or TTS playback is active (and avoids overlapping `TourPopover` `z-[202]` when Tour Guide is open).
2. **Lo-Fi Study Music Player (Hybrid Zero-Copyright Engine):**
   - **Built-in Zero-Copyright Web Audio Lo-Fi Synth (`lofiSynthEngine.ts`):** Generates authentic warm electric-piano (Rhodes-style filtered triangle/sine chord progressions), gentle dusty vinyl crackle, and soft pink-noise rain/server-room ambiance mathematically in-browser — guaranteed `0` broken CDN links, `0` copyright issues, and full offline functionality.
   - **Song Playlist Catalog + Custom MP3 Drop-In (`docs/public/audio/`):** Ships with a curated multi-track playable playlist (*Midnight Packet Beat*, *VLAN Soft Rain*, *BGP Warm Chords*, *NOC Night Lo-Fi*, *Console Vinyl Drift*) mixing generative Web Audio presets and optional local `.mp3`/`.ogg` track entries dropped into `docs/public/audio/`.
   - **Controls & Study Timer:** Play/Pause, Next/Prev track, Song list queue, Master Volume, Ambient Rain/Vinyl blend sliders, Loop/Shuffle toggles, and optional `25:00` / `50:00` Pomodoro study countdown. Never auto-plays unmuted on initial page load.
3. **Bilingual Text-to-Voice Article Reader (`ArticleTtsBar.vue`):**
   - Uses browser native `window.speechSynthesis` (zero API keys, zero server cost).
   - **Smart `.vp-doc` Prose Extractor (`ttsExtractor.ts`):** Extracts ordered readable blocks (`h1..h4`, `p`, `li`, custom callout blocks) while skipping `<pre><code>` raw CLI blocks (replacing with a configurable short spoken cue like *"Cuplikan perintah terminal"* / *"CLI command snippet"*), skipping `.mermaid-container` SVG nodes and `<VlsmCalc />` UI tables (`aria-hidden` / `.vp-raw`).
   - **Auto-Locale Voice Matching & Visual Highlighting:** Automatically selects matching `id-ID` voices on `/` and `en-*` voices on `/en/`, highlights the currently spoken DOM element (`data-tts-active="true"`), smoothly scrolls it into view, supports Speed (`0.8x`, `1.0x`, `1.25x`, `1.5x`, `1.75x`), Play/Pause/Resume/Stop, and Next/Previous section navigation.
   - Clean compact reader bar injected above articles via `#doc-before` (`v-if` hidden on `layout: home` frontmatter pages).

---

## 2. Tech Stack

- **Runtime:** Vue 3 SFC (`<script setup lang="ts">`)
- **Audio & Speech:** Native Browser `AudioContext` (Web Audio API) + HTML5 `<audio>` element + `window.speechSynthesis` (`SpeechSynthesisUtterance`)
- **UI Primitives:** Stored `Button`, `Card`, `Badge`, `cn()` (`docs/.vitepress/theme/components/ui/`) + `lucide-vue-next`
- **Testing:** Vitest (`pnpm test`) + VitePress SSR build (`pnpm docs:build`)

---

## 3. Commands

```bash
# Develop and test persistent Lo-Fi player & TTS across route navigation
pnpm docs:dev

# Run Lo-Fi queue, Pomodoro formatting, and TTS DOM extraction tests
pnpm test

# Verify VitePress SSR & production bundle
pnpm docs:build
```

---

## 4. Project Structure

```text
docs/public/audio/                          ← Optional drop-in folder + manifest README for static MP3/OGG tracks
docs/.vitepress/theme/
├── index.ts                                ← Mount StudyStudioLauncher (#nav-bar-content-after / #nav-screen-content-after),
│                                              ArticleTtsBar (#doc-before), and StudyMiniDock (#layout-bottom)
└── features/
    └── study-studio/
        ├── types.ts                        ← LofiTrack, AmbientMix, TtsBlock, TtsVoiceOption, StudioTabId
        ├── lofi/
        │   ├── lofiTracks.ts               ← Curated bilingual track catalog (Web Audio synth presets + /audio/*.mp3 slots)
        │   ├── lofiSynthEngine.ts          ← Procedural chill chord progression + filtered vinyl/rain Web Audio engine
        │   ├── useLofiPlayer.ts            ← Singleton reactive player surviving route transitions + Pomodoro timer
        │   └── LofiPanel.vue               ← Song list UI, play/skip, volume, rain/vinyl sliders, timer
        ├── tts/
        │   ├── ttsExtractor.ts             ← Pure DOM-to-TtsBlock extractor ignoring .vp-raw / .mermaid-container / pre dumps
        │   ├── useArticleTts.ts            ← SpeechSynthesis controller, chunk queue, speed, voice picker, active highlight
        │   ├── TtsPanel.vue                ← Studio drawer controls (voice, speed, code-cue toggle)
        │   └── ArticleTtsBar.vue           ← Compact inline article reader bar rendered in #doc-before on non-home pages
        ├── components/
        │   ├── StudyStudioLauncher.vue     ← Navbar/mobile tabbed popover combining Appearance (SPEC-04), Lo-Fi, & TTS
        │   └── StudyMiniDock.vue           ← Floating bottom-right mini controller active during audio/TTS playback
        ├── composables/
        │   └── useStudyStudioI18n.ts       ← Complete Indonesian / English copy synced via useData().lang
        └── __tests__/
            ├── lofiQueue.spec.ts           ← Next/Prev/Shuffle/Loop wrapping & Pomodoro time formatter tests
            └── ttsExtractor.spec.ts        ← DOM block extraction, code-block cue substitution, Mermaid/raw exclusion tests
```

---

## 5. Code Style & Architectural Best Practices

### 5.1 Pure Document Extraction for Clean Technical Speech (`tts/ttsExtractor.ts`)
Keep extraction independent of `window.speechSynthesis` so Vitest validates edge cases cleanly:

```ts
export interface TtsBlock {
  index: number;
  text: string;
  tagName: string;
  isCodeCue?: boolean;
}

export function normalizeReadableText(raw: string): string {
  return raw.replace(/\s+/g, " ").trim();
}
```

Skip nodes matching `.vp-raw`, `.mermaid-container`, `script`, `style`, `[aria-hidden="true"]`, and transform `<pre>` code blocks into optional concise spoken markers (`"Blok kode konfigurasi."` / `"Configuration command block."`) so routers' raw hexadecimal or interface dumps are never spelled character-by-character unless requested.

### 5.2 Chrome Browser `speechSynthesis` Reliability Workarounds
- Guard `typeof window === "undefined" || !("speechSynthesis" in window)` cleanly so Safari/headless environments without voices show a helpful unsupported notice instead of throwing errors.
- Listen to `voiceschanged` (with an immediate sync read fallback) because Chromium populates `getVoices()` asynchronously.
- Split long paragraphs (`> 220` chars) gently at sentence boundaries before queuing utterances to avoid Chromium's ~15-second long-utterance stall bug.
- Cancel ongoing `speechSynthesis` automatically in `watch(() => route.path)` on page navigation.

### 5.3 Safe Web Audio Activation
Initialize `AudioContext` **strictly inside user click handlers** (`play()`, `toggle()`) so browsers never block or log autoplay warnings, and gracefully degrade if `AudioContext` is unavailable.

---

## 6. Testing Strategy

- **Vitest Unit Tests:**
  1. `lofiQueue.spec.ts`: Next/prev index wrap-around, shuffle non-repeat logic, MP3 vs Web Audio track metadata lookup, Pomodoro mm:ss formatting.
  2. `ttsExtractor.spec.ts`: Sentence splitting (`<= 220` chars per chunk), skipping `.mermaid-container` & `.vp-raw`, converting `<pre>` to spoken cue when `skipCodeBlocks: true`, and bilingual cue selection (`id` vs `en`).
- **SSR Build Check:** `pnpm docs:build` confirms `AudioContext`, `HTMLAudioElement`, and `window.speechSynthesis` are never invoked during SSR.
- **Browser QA:**
  - Verify clicking **Play** on Lo-Fi song list starts playback cleanly, survives clicking from `/guide/introduction` to `/ecosystem/cisco/index` and `/tools/vlsm` without interruption, and keeps `StudyMiniDock` clear of `TourPopover`.
  - Verify `ArticleTtsBar` extracts prose cleanly on `/guide/layer-2/vlans` and `/en/guide/layer-2/vlans`, highlights active paragraph, cancels cleanly on route change, and works at `375x812` mobile.

---

## 7. Boundaries

- **Always Do:**
  - Keep `AudioContext` and `window.speechSynthesis` strictly user-triggered (zero unrequested noise on load).
  - Support both `id` and `en` UI copy + `id-ID` / `en-*` voice preferences dynamically.
  - Keep navbar width lean by consolidating Study Studio controls into one trigger pill (`<= 2` custom utility buttons total alongside `TourLauncher` in desktop navbar).
- **Ask First:**
  - Embedding third-party Lo-Fi YouTube live streams or bundling large (>5 MB) MP3 files directly in git.
  - Adding external audio/TTS npm packages (`howler`, `tone`).
- **Never Do:**
  - Autoplay sound unmuted on initial visit.
  - Leak `speechSynthesis` playback across SPA page navigations without user awareness.

---

## 8. Success Criteria

- [ ] Lo-Fi player offers an interactive song list, ambient mixer (rain/vinyl), volume, shuffle/loop, and Pomodoro timer that continues playing smoothly across page navigation.
- [ ] Out-of-the-box Lo-Fi tracks work immediately with zero external dependencies or broken audio links (plus easy `/audio/*.mp3` drop-in support).
- [ ] Text-to-Voice reader bar appears on guide/lab pages (not Home hero), extracts clean documentation prose (skipping SVG diagrams & noisy dumps), auto-selects Indonesian/English voice by route locale, highlights active paragraphs, and supports speed & pause/skip controls.
- [ ] Unified `StudyStudioLauncher` exposes Appearance (`SPEC-04`), Lo-Fi, and TTS cleanly on Desktop navbar & Mobile nav drawer with `0` console errors and `pnpm docs:build` passing.

---

## 9. Open Questions

1. **Additional MP3 Playlist Assets:** Confirm if the hybrid approach (built-in generative Web Audio Lo-Fi tracks ready immediately + optional `docs/public/audio/*.mp3` folder where you can drop your own favorite tracks) fits best, or if you want an option to paste a custom YouTube Lo-Fi stream URL inside the Lo-Fi drawer.

---

## 10. Implementation Plan & Sprint Tasks

- [ ] **Task 5.1: Build Lo-Fi Track Catalog, Web Audio Synth Engine & Player Composable + Tests**
  - **Acceptance:** `lofiTracks.ts`, `lofiSynthEngine.ts`, and `useLofiPlayer.ts` support track switching, procedural chord/beat generation, ambient rain/vinyl gain blending, MP3 playback, and Pomodoro countdown.
  - **Verify:** `pnpm test` (`lofiQueue.spec.ts`) passes 100%.
  - **Files:** `docs/.vitepress/theme/features/study-studio/lofi/**`, `docs/public/audio/README.md`, `__tests__/lofiQueue.spec.ts`.

- [ ] **Task 5.2: Build TTS DOM Extractor, Speech Composable & `ArticleTtsBar.vue` + Tests**
  - **Acceptance:** `ttsExtractor.ts` chunks clean prose & substitutes code cues; `useArticleTts.ts` auto-matches `id`/`en` voices, highlights spoken elements, and cancels cleanly on route change; `ArticleTtsBar.vue` renders in `#doc-before`.
  - **Verify:** `pnpm test` (`ttsExtractor.spec.ts`) and browser playback test on ID & EN docs pass.
  - **Files:** `docs/.vitepress/theme/features/study-studio/tts/**`, `__tests__/ttsExtractor.spec.ts`.

- [ ] **Task 5.3: Build Unified `StudyStudioLauncher.vue` + `StudyMiniDock.vue` & Wire Layout Slots**
  - **Acceptance:** Tabbed Studio popover combines Appearance (`SPEC-04`), Lo-Fi (`SPEC-05`), and TTS (`SPEC-05`) cleanly in `#nav-bar-content-after` & `#nav-screen-content-after`; floating mini dock cooperates cleanly with `TourOverlay` and updates `tourTracks.ts` to highlight Study Studio.
  - **Verify:** `pnpm test`, `pnpm docs:build`, and desktop + `375x812` mobile browser QA pass cleanly.
  - **Files:** `docs/.vitepress/theme/features/study-studio/components/**`, `docs/.vitepress/theme/index.ts`, `docs/.vitepress/theme/features/tour/data/tourTracks.ts`.
