# SPEC-07: Desktop RJ-45 Sticky Companion & Open Donations / QRIS Hub

> **Status:** Completed & Verified (`pnpm test` + `pnpm docs:build` + Desktop/Mobile Browser QA)  
> **Scope:** `docs/.vitepress/theme/features/companion/` (`Rj45Companion.vue`, mounted via `#layout-bottom`), `docs/.vitepress/theme/features/support/` (`SupportDonations.vue`), `docs/about/support.md`, `docs/en/about/support.md`, `docs/public/qris-oktanetflow.png` (drop-in slot), Study Studio toggle (`SPEC-05`), and `docs/.vitepress/config.mts`.

---

## 1. Objective

### Problem Statement
1. Long networking study sessions feel livelier when paired with a lighthearted companion — similar to Discord's animated walking chat pet — tailored authentically to Oktanetflow's networking theme without blocking page clicks or crowding mobile viewports.
2. Oktanetflow currently offers zero dedicated space where appreciative learners can support infrastructure/server upkeep via **Indonesian QRIS** or optional community platforms without intrusive ads or paywalls.

### Goal
Deliver two warm, non-intrusive community & delight modules under `SPEC-07`:
1. **Desktop-Only Sticky Bottom Animated RJ-45 Companion (`Rj45Companion.vue`):**
   - Renders an animated SVG/pixel-art **RJ-45 Connector Buddy** (amber-green Ethernet link LEDs, gold contacts, bobbing legs, and coiled patch-cable tail) walking smoothly back-and-forth along the **very bottom edge** of the viewport (`fixed bottom-0 inset-x-0 z-[70] pointer-events-none`).
   - Strictly visible **only on desktop (`>= 1024px`, `hidden lg:block`)** so mobile/tablet layouts remain spotless.
   - **Enabled by default on desktop** for first-time visitors with a crisp **Enable/Disable RJ-45 Buddy** + **Speech Bubbles** switch persisted inside Study Studio (`localStorage` key `oktanetflow:companion:v1`), automatically honoring `prefers-reduced-motion: reduce`.
   - Occasionally pauses gently (`resting` / `blinking link LED`) and shows brief localized speech bubbles (`"Link Up 1Gbps!"`, `"Minum air dulu yuk"`, `"Checking VLAN 10..."`, `"Santai, pelajari pelan-pelan"`).
2. **Open Donations & QRIS Support Page (`/about/support` & `/en/about/support`):**
   - Clean, bilingual donation showcase (`<SupportDonations />`) mounted under **Tentang → Dukung Oktanetflow** and **About → Support Oktanetflow**.
   - Features a dedicated **QRIS Card Frame** loading `/qris-oktanetflow.png` (with a safe fallback `@error` placeholder card guiding the site maintainer where to drop the QRIS PNG until uploaded, so broken image icons never appear).
   - Configurable creator support links (`Saweria`, `Trakteer`, `Ko-fi`, `GitHub Sponsors`, `GitHub Star`) managed cleanly from one editable TypeScript registry (`supportConfig.ts`), plus transparent "Where Support Goes" notes and a zero-nag policy.

---

## 2. Tech Stack

- **Runtime:** Vue 3 `<script setup lang="ts">` + CSS Keyframes + `requestAnimationFrame`
- **Styling & UI Primitives:** Tailwind CSS v4 + existing `Card`, `Badge`, `Button`, inside `.vp-raw` isolation (`lucide-vue-next` icons)
- **Persistence:** SSR-safe `localStorage` (`oktanetflow:companion:v1`)
- **Testing:** Vitest (`pnpm test`) + `i18nParity.spec.ts` + VitePress SSR build (`pnpm docs:build`)

---

## 3. Commands

```bash
# Develop and preview RJ-45 bottom companion & Donations page
pnpm docs:dev

# Run companion motion math, support config, and ID/EN parity tests
pnpm test

# Full VitePress SSR + dead-link build check
pnpm docs:build
```

---

## 4. Project Structure

```text
docs/public/
└── (qris-oktanetflow.png)                  ← Drop-in static path for real QRIS PNG image (graceful fallback if absent)

docs/.vitepress/theme/
├── index.ts                                ← Mount Rj45Companion (#layout-bottom) & register SupportDonations globally
└── features/
    ├── companion/
    │   ├── types.ts                        ← CompanionPrefs, CompanionActionState, CompanionQuote
    │   ├── utils/
    │   │   ├── companionStorage.ts         ← SSR-safe localStorage prefs (default enabled: true, bubbles: true)
    │   │   └── companionPhysics.ts         ← Pure 1D edge-to-edge patrol stepper, flip direction & rest cycles
    │   ├── composables/
    │   │   └── useCompanion.ts             ← Singleton state synced with Study Studio toggle
    │   ├── components/
    │   │   └── Rj45Companion.vue           ← Fixed bottom-0 desktop-only (>= 1024px) animated SVG RJ-45 buddy
    │   └── __tests__/
    │       └── companionPhysics.spec.ts
    └── support/
        ├── data/
        │   └── supportConfig.ts            ← Editable QRIS metadata & Saweria/Trakteer/Ko-fi/GitHub Sponsor links
        ├── components/
        │   └── SupportDonations.vue        ← QRIS card (with fallback preview), support links & transparency notes
        └── __tests__/
            └── supportConfig.spec.ts

docs/about/support.md                       ← Indonesian Donations & QRIS page
docs/en/about/support.md                    ← English Donations & QRIS page
docs/about/index.md & docs/en/about/index.md
docs/.vitepress/config.mts                  ← Register /about/support & /en/about/support in nav & sidebar
```

---

## 5. Code Style & Architectural Best Practices

### 5.1 Non-Intrusive Bottom Layering (`Rj45Companion.vue`)
Keep the patrol rail `pointer-events-none` across the full viewport width (`bottom: 0`) strictly at VitePress desktop widths (`>= 960px`) so clicking page buttons, pagination links, code copy icons, and `StudyMiniDock` is **never blocked**. Default walking speed (`96 px/s`) paces continuously across the full screen width and reverses smoothly at edges, controlled explicitly via the **Studio** RJ-45 toggle button:

```vue
<Teleport v-if="isMounted && isDesktop && prefs.enabled" to="body">
  <div
    class="vp-raw rj45-rail pointer-events-none fixed inset-x-0 bottom-0 z-[70] h-28 select-none overflow-hidden"
    aria-hidden="true"
  >
    <!-- Sprite translates smoothly along X from 16px to (viewportWidth - 84px) -->
  </div>
</Teleport>
```

### 5.2 Graceful QRIS Fallback (`SupportDonations.vue`)
Avoid broken `<img>` icons before `docs/public/qris-oktanetflow.png` exists by listening to `@error="qrisMissing = true"` client-side cleanly (SSR initializes `qrisMissing = false` identically on server & initial hydration!). When absent, display an instructional merchant QRIS placeholder card clearly stating the drop-in path `docs/public/qris-oktanetflow.png`.

---

## 6. Testing Strategy

- **Vitest Unit Tests:**
  1. `companionPhysics.spec.ts`: Verifies boundary bouncing/flipping (`direction: 1 | -1`), rest interval pauses, clamping inside narrow vs wide desktop viewports (`1024`–`2560px`), and `companionStorage` defaults (`enabled: true`).
  2. `supportConfig.spec.ts`: Verifies default QRIS asset path `/qris-oktanetflow.png`, non-empty ID/EN labels for all support cards, and valid URL structure.
  3. `i18nParity.spec.ts`: Ensures `/about/support.md` and `/en/about/support.md` pass 1:1 parity & clean canonical metadata checks.
- **Browser QA:**
  - Verify `Rj45Companion` walks briskly back-and-forth along `bottom: 0` at `>= 960px` (`1440x900`), flips direction cleanly at viewport edges, shows subtle speech bubbles, toggles cleanly ON/OFF from the single `RJ-45 Desktop Buddy` / `Teman RJ-45 (Desktop)` button inside Study Studio (`grid-cols-[minmax(0,1fr)_auto]` separating label and `ON`/`OFF` badge, leaving the navbar Studio button uncrowded), and stays **completely hidden** at `375x812` & `768x1024`.
  - Verify `/about/support` and `/en/about/support` render crisp QRIS card + community cards in Light & Dark modes with `0` console/hydration errors.

---

## 7. Boundaries

- **Always Do:**
  - Keep `Rj45Companion` desktop-only (`>= 960px`) and `pointer-events-none` at `bottom: 0`.
  - Keep `Rj45Companion` walking by default (`enabled: true`) with an explicit Study Studio ON/OFF button toggle rather than silently locking playback on OS reduced-motion flags.
  - Keep `docs/public/qris-oktanetflow.png` optional with clean fallback preview until maintainer places actual image.
- **Ask First:**
  - Adding intrusive donation banners or modal popups outside `/about/support` and About index links.
- **Never Do:**
  - Place real or hardcoded payment account credentials not supplied by the maintainer.
  - Render animated walking sprites on mobile or tablet viewports (`< 960px`), or add duplicate navbar toggle buttons outside the single Studio popover control.

---

## 8. Success Criteria

- [ ] Animated RJ-45 connector companion walks back-and-forth stuck to the very bottom edge on desktop (`>= 1024px`), hidden on mobile/tablet, toggled via Study Studio (`enabled: true` default), and zero blocking interaction.
- [ ] Dedicated `/about/support` and `/en/about/support` pages showcase the QRIS card (`/qris-oktanetflow.png` + fallback), Saweria/Trakteer/Ko-fi/GitHub cards, and "How Support Helps" transparency section cleanly in ID & EN.
- [ ] All Vitest unit tests, `i18nParity`, `pnpm docs:build` (`ignoreDeadLinks: false`), and Desktop/Mobile browser checks pass `100%` with `0` console errors.

---

## 9. Open Questions

1. **Creator QRIS & Payment Links:** Once implemented, replace `/qris-oktanetflow.png` in `docs/public/qris-oktanetflow.png` and paste your live Saweria / Trakteer / Ko-fi URLs inside `docs/.vitepress/theme/features/support/data/supportConfig.ts`.

---

## 10. Implementation Plan & Sprint Tasks

- [ ] **Task 7.1: Build RJ-45 Patrol Physics, Storage & Companion Component + Unit Tests**
  - **Acceptance:** `companionPhysics.ts`, `companionStorage.ts`, `useCompanion.ts`, and `Rj45Companion.vue` render a walking SVG RJ-45 connector along `bottom: 0` strictly on `>= 1024px`, toggled inside `StudyStudioLauncher` / `LofiPanel`.
  - **Verify:** `pnpm test` (`companionPhysics.spec.ts`) passes 100%.
  - **Files:** `docs/.vitepress/theme/features/companion/**`, `docs/.vitepress/theme/features/study-studio/**`, `docs/.vitepress/theme/index.ts`.

- [ ] **Task 7.2: Build Open Donations & QRIS Page (`/about/support` & `/en/about/support`) + Config Routes**
  - **Acceptance:** `supportConfig.ts`, `SupportDonations.vue`, `docs/about/support.md`, `docs/en/about/support.md`, `about/index.md` links, and `config.mts` entries pass `i18nParity` and SSR build cleanly.
  - **Verify:** `pnpm test`, `pnpm docs:build`, and Light/Dark Desktop/Mobile browser checks pass `100%`.
  - **Files:** `docs/.vitepress/theme/features/support/**`, `docs/about/**`, `docs/en/about/**`, `docs/.vitepress/config.mts`.
