# SPEC-06: YouTube Guide Embed Cards & Interactive Learning Power-Ups

> **Status:** Completed & Verified (`pnpm test` + `pnpm docs:build` + Live Browser QA)  
> **Scope:** `docs/.vitepress/theme/components/` (`VideoCard.vue`, `VideoCardGrid.vue`, `TrackProgressBanner.vue`, `QuickQuiz.vue`, `CliReferenceTool.vue`), `docs/.vitepress/theme/features/learning/`, overview & lab Markdown pages (`docs/guide/introduction.md`, `docs/ecosystem/**`, `docs/infra/**`, `docs/en/**`), and `docs/tools/cli-reference.md` + `docs/en/tools/cli-reference.md`.

---

## 1. Objective

### Problem Statement
1. Category overview pages (`docs/guide/introduction.md`, `docs/ecosystem/index.md`, vendor `index.md` files, `docs/infra/index.md`, and lab modules) are currently text-only Markdown lists without visual video walkthrough cards that let learners watch complementary explanations right at the entry menu of each track and lab.
2. Beyond passive reading, learners working through Oktanetflow's multi-vendor labs (`Cisco`, `MikroTik`, `Juniper`, `Ruijie`, `Linux`, `Proxmox`) would benefit enormously from high-utility learning tools: tracking which labs they have completed, testing comprehension after core theory guides, and comparing vendor CLI commands side-by-side in one searchable tool.

### Goal
Enhance Oktanetflow's learning workflows with **4 high-impact interactive modules** integrated seamlessly across Markdown guides and `/tools/`:
1. **YouTube Embed Box Cards on Guide & Lab Intro Pages (`<VideoCard />` & `<VideoGrid />`):**
   - Lightweight **lazy-facade YouTube embed cards** (`lite-youtube` pattern): displays a sharp `16:9` thumbnail poster, duration pill, vendor/level badge, localized title & summary, Play overlay button, and **"Watch on YouTube"** fallback link — loading the privacy-enhanced `https://www.youtube-nocookie.com/embed/<ID>?autoplay=1` iframe **only when clicked**.
   - Backed by a central bilingual `videoCatalog.ts` registry mapped by track key (`guide-intro`, `ecosystem-overview`, `cisco-mastery`, `mikrotik-essentials`, `juniper-lab`, `ruijie-lab`, `infra-overview`, `linux-shell`, `vm-proxmox`, `server-dell`, `hardware`, `software`, plus per-lab slots) AND clean inline fallback card state (`"Video ID coming soon — configure in videoCatalog.ts"` or creator URL paste) until confirmed video IDs are populated.
2. **Interactive Lab Progress & Mastery Tracker (`<LabProgressCheck />` & `<TrackProgressSummary />`):**
   - Adds a compact localized **Mark Lab Completed / In Progress** checkbox button at the top/bottom of lab guides (`localStorage` key `oktanetflow:progress:v1`), plus live **% Mastery Progress Cards** on every category overview (`cisco/index.md`, `mikrotik/index.md`, `juniper/index.md`, `ruijie/index.md`, `infra/*/index.md` and `/en/` mirrors).
3. **Multi-Vendor CLI Command Comparator Tool (`/tools/cli-reference` & `/en/tools/cli-reference`):**
   - A new interactive tool page (`<CliReferenceTool />`) matching `<VlsmCalc />` UI quality: filter by networking task (*Interface IP*, *Create VLAN & Trunk*, *Static Route*, *OSPF*, *NAT Masquerade*, *SSH Management*, *Inspect Neighbors/ARP*), toggle vendors (`Cisco IOS`, `MikroTik RouterOS`, `Juniper Junos`, `Ruijie RGOS`, `Linux ip/ss`), substitute custom parameter inputs (e.g., VLAN ID, IP/prefix, Gateway) dynamically, and one-click copy commands!
4. **End-of-Guide Quick Comprehension Quizzes (`<QuickQuiz />`):**
   - Compact 3-question interactive review widget embedded at the end of foundational theory guides (`tcp-udp.md`, `switch-concept.md`, `vlans.md`, `stp.md`, `routing.md`, `static-routing.md`, `dynamic-routing.md` in `id` & `/en/`) with immediate answer feedback and explanation notes.

---

## 2. Tech Stack

- **Runtime:** Vue 3 `<script setup lang="ts">` registered globally in `docs/.vitepress/theme/index.ts`
- **Styling & UI Primitives:** Tailwind CSS v4 + existing `Card`, `Badge`, `Button`, `Input`, `cn()`, inside `.vp-raw` isolation
- **Navigation Integration:** `docs/.vitepress/config.mts` updated cleanly for `/tools/cli-reference` and `/en/tools/cli-reference` (both `nav` and `sidebar` per `AGENTS.md`)
- **Testing:** Vitest (`pnpm test`) + `i18nParity.spec.ts` + VitePress SSR/dead-link build (`pnpm docs:build`)

---

## 3. Commands

```bash
# Develop and preview VideoCards, Lab Progress, QuickQuiz, and /tools/cli-reference
pnpm docs:dev

# Run learning unit tests & ID/EN route parity validation
pnpm test

# Full VitePress build verifying zero dead links and clean SSR across all 136+ pages
pnpm docs:build
```

---

## 4. Project Structure

```text
docs/.vitepress/
├── config.mts                              ← Register /tools/cli-reference & /en/tools/cli-reference in nav + sidebar
└── theme/
    ├── index.ts                            ← Register VideoGrid, VideoCard, TrackProgressSummary, LabProgressCheck,
    │                                          QuickQuiz, and CliReferenceTool globally
    └── features/
        ├── videos/
        │   ├── types.ts                    ← VideoEntry, VideoTrackKey
        │   ├── data/
        │   │   └── videoCatalog.ts         ← Bilingual video cards keyed by track/lab + YouTube ID/URL parser
        │   ├── utils/
        │   │   └── youtubeUrl.ts           ← Extract 11-char ID cleanly from watch?v=, youtu.be/, shorts/, embed/
        │   ├── components/
        │   │   ├── VideoCard.vue           ← Lazy lite-youtube facade card + fallback "Coming Soon" / custom slot card
        │   │   └── VideoGrid.vue           ← Renders responsive 1–3 col curated video cards for a given track prop
        │   └── __tests__/
        │       └── youtubeUrl.spec.ts
        ├── learning/
        │   ├── data/
        │   │   ├── trackRegistry.ts        ← Canonical lab slug lists per track (cisco, mikrotik, juniper, ruijie, linux, vm, server, software)
        │   │   ├── quizBank.ts             ← 3-question bilingual comprehension checks for foundational theory guides
        │   │   └── cliMatrix.ts            ← Parameterized multi-vendor CLI command entries (Cisco/MikroTik/Junos/Ruijie/Linux)
        │   ├── composables/
        │   │   └── useLabProgress.ts       ← SSR-safe localStorage completed-labs store + track percentage calculator
        │   ├── components/
        │   │   ├── TrackProgressSummary.vue
        │   │   ├── LabProgressCheck.vue
        │   │   ├── QuickQuiz.vue
        │   │   └── CliReferenceTool.vue
        │   └── __tests__/
        │       ├── labProgress.spec.ts
        │       └── cliTemplates.spec.ts
        └── __tests__/
            └── i18nParity.spec.ts          ← Verify new /tools/cli-reference parity between root and /en/

docs/tools/cli-reference.md                 ← Indonesian Multi-Vendor CLI Cheatsheet tool page
docs/en/tools/cli-reference.md              ← English Multi-Vendor CLI Cheatsheet tool page
docs/**/index.md & docs/en/**/index.md      ← Embed <VideoGrid track="..." /> + <TrackProgressSummary track="..." />
docs/**/lab-*.md & docs/en/**/lab-*.md      ← Add optional <VideoGrid ... /> / <LabProgressCheck /> header/footer hooks
docs/guide/**/*.md & docs/en/guide/**/*.md  ← Add <QuickQuiz topic="..." /> on foundational concepts
```

---

## 5. Code Style & Architectural Best Practices

### 5.1 Lazy Privacy-Enhanced YouTube Facade (`VideoCard.vue`)
Never mount `<iframe>` elements until clicked so category pages load instantaneously with zero third-party tracker overhead:

```vue
<script setup lang="ts">
import { computed, ref } from "vue";
import { buildYoutubeEmbedUrl, buildYoutubeThumbUrl } from "../utils/youtubeUrl";

const props = defineProps<{
  youtubeId?: string;
  title: string;
  summary?: string;
  duration?: string;
}>();

const activated = ref(false);
const embedSrc = computed(() =>
  props.youtubeId ? buildYoutubeEmbedUrl(props.youtubeId) : null
);
const thumbSrc = computed(() =>
  props.youtubeId ? buildYoutubeThumbUrl(props.youtubeId) : null
);
</script>
```

When `youtubeId` is unset (slot awaiting creator video selection), render a clean dashed-border `.vp-raw` placeholder card showing topic description + **"Siap Disematkan / Slot Video"** notice cleanly rather than broken `iframe` errors!

### 5.2 Dynamic Dual-Locale Components (Zero File Duplication)
Every component (`VideoGrid`, `TrackProgressSummary`, `LabProgressCheck`, `QuickQuiz`, `CliReferenceTool`) resolves Indonesian vs English text automatically via `useData().lang` (`lang.startsWith("en") ? "en" : "id"`), adhering strictly to `SPEC-01` and `AGENTS.md`.

### 5.3 Safe CLI Parameter Interpolation (`cliMatrix.ts`)
Replace tokenized placeholders (`{vlanId}`, `{vlanName}`, `{cidr}`, `{gateway}`) safely via plain regex/string map substitution — zero `eval()` or template execution — and compute subnet masks if the user enters a CIDR prefix.

---

## 6. Testing Strategy

- **Vitest Unit Tests:**
  1. `youtubeUrl.spec.ts`: Extracts exact 11-character IDs across `youtube.com/watch?v=...`, `youtu.be/...`, `youtube.com/embed/...`, strips playlist/timestamp ambiguity safely, returns `null` for malformed inputs, and generates `youtube-nocookie.com/embed/...` URLs.
  2. `labProgress.spec.ts`: Marks/unmarks lab routes cleanly, strips `.html` / locale `/en/` normalization differences so completing a lab on `/ecosystem/cisco/...` also reflects when browsing `/en/ecosystem/cisco/...`, and calculates accurate track percentages (`0%`–`100%`).
  3. `cliTemplates.spec.ts`: Verifies parameter substitution across all vendor entries (Cisco IOS, MikroTik RouterOS, Junos, Ruijie, Linux) without unreplaced `{tokens}`.
  4. `i18nParity.spec.ts`: Updated to cover `/tools/cli-reference` parity in both `docs/` & `docs/en/` and `config.mts`.
- **VitePress Build & Dead-Link Gate:** `pnpm docs:build` with `ignoreDeadLinks: false`.
- **Browser QA:**
  - Verify clicking `<VideoCard />` poster swaps smoothly to active YouTube player (`youtube-nocookie.com`) on `/guide/introduction` and `/ecosystem/cisco/index`.
  - Verify `/tools/cli-reference` & `/en/tools/cli-reference` filter/substitute/copy flows, `<QuickQuiz />` answer states, and `<TrackProgressSummary />` state persistence across reloads in Dark & Light modes.

---

## 7. Boundaries

- **Always Do:**
  - Validate every YouTube video ID before shipping real embeds; never fabricate unverified video IDs.
  - Keep `<VideoCard>` embeds lazy-loaded on click (`loading="lazy"` thumbnail prior to activation).
  - Register `/tools/cli-reference` and `/en/tools/cli-reference` symmetrically in `docs/.vitepress/config.mts` (`nav` & `sidebar`).
  - Normalize progress route keys across `id` (`/...`) and `en` (`/en/...`) so learner progress carries over seamlessly across language switches.
- **Ask First:**
  - Sourcing curated third-party YouTube URLs vs leaving clean creator video slots to fill in `videoCatalog.ts`.
  - Adding bulk frontmatter/tags across all ~45 lab `.md` files automatically via script.
- **Never Do:**
  - Embed auto-playing iframes or slow blocking YouTube JS SDK scripts globally on initial page load.
  - Break existing `lab-NN-` file naming conventions or VitePress `ignoreDeadLinks: false`.

---

## 8. Success Criteria

- [ ] `<VideoGrid />` / `<VideoCard />` cards appear cleanly on intro/overview guides (`guide/introduction`, `ecosystem/index`, vendor `index.md` pages, `infra/index`, category intros) and lazy-load `youtube-nocookie.com` embeds only upon user click.
- [ ] `<LabProgressCheck />` & `<TrackProgressSummary />` accurately track lab mastery percentages per vendor/infra track and sync seamlessly across `id`/`en` locales.
- [ ] `/tools/cli-reference` and `/en/tools/cli-reference` let users filter networking tasks, compare Cisco IOS / MikroTik / Junos / Ruijie / Linux commands side-by-side, customize VLAN/IP parameters live, and copy commands cleanly.
- [ ] Core theory guides (`tcp-udp`, `switch-concept`, `vlans`, `stp`, `routing`, `static-routing`, `dynamic-routing`) include interactive `<QuickQuiz />` checks in both `id` and `en`.
- [ ] `pnpm test`, `pnpm docs:build` (`ignoreDeadLinks: false`), and live browser verification pass `100%`.

---

## 9. Open Questions

1. **YouTube Video Population Preference:** Should we populate `<VideoCard>` entries initially with (a) **ready-to-edit curated catalog slots** pointing to official vendor overview playlists/wait-for-URL placeholders so you can paste your exact preferred videos in `videoCatalog.ts`, OR (b) suggest verified official channels/videos alongside your own?
2. **Lab File Rollout Scope:** For individual `lab-*.md` pages (~45 files across ID + EN), confirm whether `<LabProgressCheck />` and `<VideoGrid />` should be mounted **globally via VitePress `#doc-before` / `#doc-after` layout slots keyed by route** (cleaner, touches 0–2 lines per markdown overview!) vs editing all 45+ individual lab `.md` files directly! *(Note: Layout-slot lookup by route keeps Markdown files minimal while still working on every single lab automatically!)*

---

## 10. Implementation Plan & Sprint Tasks

- [ ] **Task 6.1: Build YouTube Facade Components & Video Catalog (`VideoCard.vue`, `VideoGrid.vue`, `youtubeUrl.ts`) + Tests**
  - **Acceptance:** Extracts valid YouTube IDs cleanly, displays crisp poster + duration + bilingual metadata, lazy-loads `youtube-nocookie.com` on click, and gracefully renders configurable placeholder cards when `youtubeId` is unset.
  - **Verify:** `pnpm test` (`youtubeUrl.spec.ts`) passes 100%.
  - **Files:** `docs/.vitepress/theme/features/videos/**`, `docs/.vitepress/theme/index.ts`.

- [ ] **Task 6.2: Build Lab Progress Tracker (`useLabProgress.ts`, `LabProgressCheck.vue`, `TrackProgressSummary.vue`) + Tests**
  - **Acceptance:** Locale-normalized lab completion state persists cleanly in `localStorage` and computes track mastery percentage per category (`cisco`, `mikrotik`, `juniper`, `ruijie`, `linux`, `vm`, `server`, `software`).
  - **Verify:** `pnpm test` (`labProgress.spec.ts`) passes 100%.
  - **Files:** `docs/.vitepress/theme/features/learning/{data/trackRegistry.ts,composables/useLabProgress.ts,components/{LabProgressCheck,TrackProgressSummary}.vue}`, `__tests__/labProgress.spec.ts`.

- [ ] **Task 6.3: Build Multi-Vendor CLI Reference Tool (`/tools/cli-reference` & `/en/tools/cli-reference`) + QuickQuiz**
  - **Acceptance:** Side-by-side vendor CLI comparison matrix with live VLAN/IP substitution and copy buttons + 3-question `QuickQuiz.vue` wired on theory guides + symmetric `config.mts` nav/sidebar routes.
  - **Verify:** `pnpm test` (`cliTemplates.spec.ts` + `i18nParity.spec.ts`) and `pnpm docs:build` pass cleanly.
  - **Files:** `docs/.vitepress/theme/features/learning/{data/{cliMatrix,quizBank}.ts,components/{CliReferenceTool,QuickQuiz}.vue}`, `docs/tools/cli-reference.md`, `docs/en/tools/cli-reference.md`, `docs/.vitepress/config.mts`, `docs/.vitepress/theme/index.ts`.

- [ ] **Task 6.4: Embed Intro `<VideoGrid>` & Progress Summaries Across Guide, Ecosystem & Infra Overviews (`id` + `en`)**
  - **Acceptance:** Overview pages (`guide/introduction`, `ecosystem/index`, vendor `index.md`, `infra/index`, sub-category `index.md`) showcase YouTube guide boxes and track progress badges cleanly, and Tour Guide steps optionally highlight new learning power-ups.
  - **Verify:** `pnpm test`, `pnpm docs:build` (`ignoreDeadLinks: false`), and live Light/Dark Desktop/Mobile browser QA pass 100%.
  - **Files:** Overview & theory `.md` pages (`docs/` & mirrored `docs/en/`), `docs/.vitepress/theme/index.ts`.
