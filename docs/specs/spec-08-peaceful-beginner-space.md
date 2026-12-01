# SPEC-08: Peaceful Self-Paced Beginner Learning Space

> **Status:** Completed & Verified (`pnpm test` + `pnpm docs:build` + Desktop/Mobile Browser QA)  
> **Scope:** `docs/.vitepress/theme/features/appearance/` (`Zen Reading Mode`), `docs/.vitepress/theme/features/study-studio/` (`15m/25m` gentle break timer & hydration chime), `docs/.vitepress/theme/features/learning/` (`BeginnerPathCard.vue`, `ResumeLessonBanner.vue`, `GlossaryTool.vue`, `StudyNotesCard.vue`), `docs/tools/glossary.md`, `docs/en/tools/glossary.md`, Home & Guide Intro pages, and `docs/.vitepress/config.mts`.

---

## 1. Objective

### Problem Statement
First-time networking learners frequently feel overwhelmed by dense technical terminology, multi-panel navigation chrome, and uncertainty over *where to start next* or *how to pace themselves* without stress.

### Goal
Transform Oktanetflow into a **calm, beginner-friendly, self-paced learning sanctuary** with 5 integrated pillars from `SPEC-08`:
1. **Zen / Calm Reading Mode (`Mode Baca Tenang`):**
   - One toggle inside Study Studio (`Tampilan` tab) applies `data-zen-mode="true"` on `<html>`, smoothly fading out the left `.VPSidebar` and right `.VPDocAside` outline so article content centers into a peaceful single-column view (plus a clean subtle `"Keluar Mode Tenang"` / `"Exit Zen Mode"` floating pill to exit anytime).
2. **Gentle Self-Paced Study Timer (`15m Santai` / `25m Fokus`) + Hydration Chime:**
   - Adds calm pace presets (`15m` gentle start / `25m` steady session) in `useLofiPlayer.ts` & `LofiPanel.vue` paired with a gentle optional soft chime + encouraging eye-rest/water reminder inside `StudyMiniDock` when completed.
3. **Beginner Starter Roadmap & "Resume Last Lesson" (`BeginnerPathCard.vue` & `ResumeLessonBanner.vue`):**
   - Automatically remembers the learner's most recently visited guide or lab (`localStorage` key `oktanetflow:last-lesson:v1`) and surfaces a reassuring **"Lanjutkan Pelajaran Terakhir" (`Continue Where You Left Off`)** strip cleanly on `/` and `/guide/introduction` (& `/en/` mirrors).
   - Displays a zero-pressure **5-Step Beginner Roadmap** (*1. TCP/UDP → 2. Konsep Switch → 3. VLAN → 4. Kalkulator VLSM → 5. Praktikum Pertama Cisco/MikroTik*) explaining clearly *"Pelajari satu langkah pada satu waktu sesuai kecepatanmu"*.
4. **Friendly Beginner Networking Glossary (`/tools/glossary` & `/en/tools/glossary` + Quick Study Studio Term Lookup):**
   - Curates 18+ core concepts (*IP Address, Subnet Mask, CIDR, VLSM, Default Gateway, MAC Address, ARP, Broadcast Domain, Collision Domain, VLAN, Access Port, Trunk 802.1Q, STP, Static Route, OSPF, NAT, DHCP, SSH*) explained in plain everyday analogies (*"VLAN = sekat ruangan kedap suara di gedung yang sama"*), filterable by level (`Pemula` / `Menengah`), with direct links to full Oktanetflow lessons.
   - Includes a compact **"Kamus Cepat" (`Quick Glossary`)** lookup inside Study Studio so beginners never lose flow while reading a guide!
5. **Private Per-Page Study Notes & Self-Paced Confidence Status (`StudyNotesCard.vue`):**
   - Appears gently below lessons/labs (`#doc-after`) giving learners a comforting **Understanding Pace Tag** (`Masih Pelajari / Perlu Ulang` vs `Sudah Paham`) and a private collapsible **Catatan Pribadiku (`My Study Notes`)** scratchpad persisted locally per normalized route (`oktanetflow:notes:v1`).

---

## 2. Tech Stack

- **Runtime:** Vue 3 `<script setup lang="ts">` + CSS Attribute Layouts (`[data-zen-mode="true"]`)
- **Audio Notification:** Gentle single-bell Web Audio harmonic chime (`playGentleChime()`, triggered only if user ran the timer)
- **Persistence:** SSR-safe `localStorage` (`oktanetflow:appearance:v1`, `oktanetflow:last-lesson:v1`, `oktanetflow:notes:v1`)
- **Testing:** Vitest (`pnpm test`) + `i18nParity.spec.ts` + VitePress SSR build (`pnpm docs:build`)

---

## 3. Commands

```bash
# Develop and preview Zen Mode, Beginner Roadmap, Glossary & Study Notes
pnpm docs:dev

# Run glossary search, note/pace storage, last-lesson normalization & i18n tests
pnpm test

# Full VitePress SSR + dead-link build check
pnpm docs:build
```

---

## 4. Project Structure

```text
docs/.vitepress/
├── config.mts                              ← Register /tools/glossary & /en/tools/glossary in nav + sidebar
└── theme/
    ├── style.css                           ← [data-zen-mode="true"] calm distraction-free doc centering rules
    ├── index.ts                            ← Register BeginnerPathCard, GlossaryTool; mount ZenExitPill, ResumeBanner, StudyNotes
    └── features/
        ├── appearance/
        │   └── ...                         ← Extend AppearancePrefs with zenMode: boolean (default false)
        ├── study-studio/
        │   ├── lofi/useLofiPlayer.ts       ← Support 15m/25m duration presets + timerFinished break state & soft chime
        │   └── components/StudyMiniDock.vue← Show gentle hydration/break message when timer hits 00:00
        └── learning/
            ├── data/
            │   ├── beginnerRoadmap.ts      ← Ordered 5-step gentle starter track (ID & EN + direct routes)
            │   └── glossaryTerms.ts        ← 18+ plain-language networking analogies & links
            ├── utils/
            │   ├── notesStorage.ts         ← SSR-safe per-route personal notes, confidence pace flag & last-lesson store
            │   └── glossarySearch.ts       ← Pure bilingual search & category filter helper
            ├── composables/
            │   └── useBeginnerSpace.ts     ← Reactive last-lesson tracker & per-page notes/confidence composable
            ├── components/
            │   ├── ZenExitPill.vue         ← Subtle floating button shown only while Zen Reading Mode is active
            │   ├── ResumeLessonBanner.vue  ← Calm "Continue Where You Left Off" card mounted on Home/Guide Intro
            │   ├── BeginnerPathCard.vue    ← Visual 5-step self-paced roadmap widget for guide/introduction
            │   ├── StudyNotesCard.vue      ← Collapsible per-page personal scratchpad & "Comfort / Revisit" toggle (#doc-after)
            │   ├── QuickGlossaryModal.vue  ← Compact term lookup embedded inside Study Studio drawer
            │   └── GlossaryTool.vue        ← Full interactive glossary page widget (/tools/glossary)
            └── __tests__/
                ├── notesStorage.spec.ts
                └── glossarySearch.spec.ts

docs/tools/glossary.md                      ← Indonesian Plain-Language Network Glossary
docs/en/tools/glossary.md                   ← English Plain-Language Network Glossary
docs/guide/introduction.md & docs/en/guide/introduction.md ← Include <BeginnerPathCard />
```

---

## 5. Code Style & Architectural Best Practices

### 5.1 CSS-Only Distraction-Free Zen Mode (`style.css`)
Avoid DOM portal juggling when hiding sidebars; control Zen Mode deterministically via `html[data-zen-mode="true"]`:

```css
@media (min-width: 960px) {
  html[data-zen-mode='true'] .VPSidebar,
  html[data-zen-mode='true'] .VPDocAside {
    display: none;
  }

  html[data-zen-mode='true'] .VPContent.has-sidebar {
    padding-left: 0;
    padding-right: 0;
  }

  html[data-zen-mode='true'] .VPDoc .container {
    max-width: 52rem;
    margin-left: auto;
    margin-right: auto;
  }
}
```

Always render a clear, accessible `<ZenExitPill />` floating pill (`Keluar Mode Tenang` / `Exit Zen Mode`) so readers are never trapped without sidebars.

### 5.2 Comforting Tone & Zero Pressure UX
- Never attach countdown punishments, red warning scores, or lockouts.
- Display confidence tags gently: `"Masih Dipelajari"` (`"Still Learning"`) vs `"Nyaman & Paham"` (`"Comfortable"`) using warm neutral/emerald pills instead of harsh error states.

---

## 6. Testing Strategy

- **Vitest Unit Tests:**
  1. `notesStorage.spec.ts`: Tests locale-normalized saving/loading (`docs/en/guide/vlans` and `/guide/vlans` share personal notes/comfort state cleanly), empty-note cleanup, and SSR `window === undefined` safety.
  2. `glossarySearch.spec.ts`: Validates bilingual matching across term titles, analogies, and difficulty levels (`beginner` / `intermediate`).
  3. `i18nParity.spec.ts`: Validates `/tools/glossary.md` and `/en/tools/glossary.md` + `about/support.md` 1:1 parity.
- **SSR & Browser QA:**
  - Verify `Zen Reading Mode` hides sidebars cleanly at `1440x900` and restores cleanly via `ZenExitPill` or Study Studio.
  - Verify `ResumeLessonBanner` remembers navigating to a lab/guide when returning to `/` or `/guide/introduction`.
  - Verify `StudyNotesCard` persists custom study text + comfort status across reload, `/tools/glossary` filters & displays analogies cleanly in Light & Dark modes, and `15m / 25m` gentle break toast triggers smoothly with `0` console/hydration errors.

---

## 7. Boundaries

- **Always Do:**
  - Keep Zen Mode reversible from both Study Studio and an always-visible floating Exit Zen pill.
  - Keep all personal notes, last-lesson bookmarks, and pacing statuses strictly local (`localStorage`) for learner privacy.
  - Guard all browser APIs inside lifecycle hooks / client callbacks for SSR hydration parity (`0` mismatch warnings).
- **Ask First:**
  - Adding cloud sync / authentication accounts for progress or notes.
- **Never Do:**
  - Hide navigation permanently on mobile without a close trigger or trap users in Zen Mode.
  - Force timed quizzes or streak penalties on beginners.

---

## 8. Success Criteria

- [ ] **Zen Reading Mode** switches smoothly via Study Studio (`Tampilan`) with an accessible `Exit Zen Mode` floating pill.
- [ ] **Beginner Roadmap & Resume Banner** remembers the latest lesson visited and outlines an approachable step-by-step path in Indonesian and English.
- [ ] **Beginner Glossary (`/tools/glossary` & `/en/tools/glossary` + Studio Quick Lookup)** explains 18+ core networking concepts using plain-language analogies.
- [ ] **Private Per-Page Study Notes & Pace Toggle** saves notes and comfort status locally across route switches and reloads.
- [ ] **Gentle Timer Presets (`15m` / `25m`)** trigger a peaceful hydration/break message on completion.
- [ ] All Vitest unit tests, `pnpm docs:build`, and browser checks pass `100%` with `0` console/hydration errors.

---

## 9. Open Questions

1. *Resolved via phase-1 clarification:* All 5 beginner-friendly modules are approved for inclusion under `SPEC-08`.

---

## 10. Implementation Plan & Sprint Tasks

- [ ] **Task 8.1: Add Zen Reading Mode & Gentle 15m/25m Timer Break Prompt**
  - **Acceptance:** `zenMode` added to `AppearancePrefs` + `[data-zen-mode="true"]` rules in `style.css` + `ZenExitPill.vue`; `useLofiPlayer.ts` & `LofiPanel.vue` add `15m / 25m` presets and soft break state on completion.
  - **Verify:** `pnpm test` passes cleanly; desktop Zen Mode hides/restores sidebars without overlap.
  - **Files:** `docs/.vitepress/theme/features/appearance/**`, `docs/.vitepress/theme/features/study-studio/**`, `docs/.vitepress/theme/style.css`.

- [ ] **Task 8.2: Build Plain-Language Network Glossary (`/tools/glossary` & Quick Studio Lookup) + Tests**
  - **Acceptance:** `glossaryTerms.ts`, `glossarySearch.ts`, `GlossaryTool.vue`, `QuickGlossaryPanel.vue`, `docs/tools/glossary.md`, `docs/en/tools/glossary.md`, and `config.mts` routes pass unit & i18n parity checks.
  - **Verify:** `pnpm test` (`glossarySearch.spec.ts` & `i18nParity.spec.ts`) passes 100%.
  - **Files:** `docs/.vitepress/theme/features/learning/**`, `docs/tools/glossary.md`, `docs/en/tools/glossary.md`, `docs/.vitepress/config.mts`.

- [ ] **Task 8.3: Build Beginner Roadmap, Resume Banner & Private Study Notes + Browser QA**
  - **Acceptance:** `notesStorage.ts`, `useBeginnerSpace.ts`, `BeginnerPathCard.vue`, `ResumeLessonBanner.vue`, and `StudyNotesCard.vue` wired cleanly into Home / Guide Intro / `#doc-after`; full suite, SSR build, and browser verification pass with `0` console errors.
  - **Verify:** `pnpm test`, `pnpm docs:build`, and live desktop + mobile QA pass `100%`.
  - **Files:** `docs/.vitepress/theme/features/learning/**`, `docs/guide/introduction.md`, `docs/en/guide/introduction.md`, `docs/.vitepress/theme/index.ts`.
