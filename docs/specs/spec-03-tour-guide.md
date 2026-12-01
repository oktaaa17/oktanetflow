# SPEC-03: Interactive Site & Feature Tour Guide

> **Status:** Completed & Verified (`pnpm test` + `pnpm docs:build` + Desktop/Mobile Browser QA)  
> **Scope:** Global VitePress Layout (`docs/.vitepress/theme/index.ts`), `docs/.vitepress/theme/features/tour/`, VLSM `data-tour` anchors, and dual-locale (`id` / `en`) Tour Guide UI.

---

## 1. Objective

### Problem Statement
Oktanetflow now provides dual-locale navigation (`/` Indonesian and `/en/` English), local search, dark/light theming, interactive Mermaid topology diagrams, downloadable lab bundles (`.pkt`, `.unl`, `.zip`, `.sh`), image lightbox previews, and the modular **VLSM IPv4 Details Calculator**. First-time visitors arriving on either the home page, documentation labs, or `/tools/vlsm` currently have no guided onboarding explaining these capabilities or how they connect across the site.

### Goal
Deliver a **zero-dependency, bilingual, context-aware Interactive Tour Guide** built natively in Vue 3 inside `docs/.vitepress/theme/features/tour/`:
1. **Auto-Launch on First Visit (Per Context):**
   - On a user's first visit to the site (`localStorage` key `oktanetflow:tour:site:v1`), automatically launch the **Site Tour** (with clear **Skip / Don't show again** and **Next / Previous** controls).
   - On a user's first visit to `/tools/vlsm` or `/en/tools/vlsm` (`localStorage` key `oktanetflow:tour:vlsm:v1`), automatically offer/launch the **VLSM Details Calculator Tour** (even if the user already completed or skipped the global site tour).
2. **Context-Aware Multi-Track Tours + Persistent Replay Launcher:**
   - Expose a clean **Tour Guide** trigger inside VitePress Layout slots (`#nav-bar-content-after` on desktop and `#nav-screen-content-after` inside the mobile drawer) so users can replay or switch tours from any page:
     - **Track A — Site Overview Tour (Global):** Local Search (`Ctrl+K`), Top Navigation Categories, ID/EN Language Switcher, Appearance (Light/Dark) Toggle, Sidebar & On-Page Outline, plus an optional CTA button on the final step to **Jump to VLSM Tour** (`/tools/vlsm` or `/en/tools/vlsm` matching active locale).
     - **Track B — Current Page Features (Dynamic Context):**
       - On `/tools/vlsm` & `/en/tools/vlsm`: Walks through Major CIDR & Presets, RFC 3021 `/31` option, Subnet Requirements Editor, **IPv4 Address Space Map** (color bars, hatched free space, clickable chips), Subnet Allocation Table, **Subnet Detail Inspector** (32-bit binary bits + Cisco IOS / MikroTik CLI), and Export Bar.
       - On Guide/Lab pages containing Mermaid diagrams, clickable images, or `<ButtonVue>` file downloads: Highlights interactive diagram controls (`.mermaid-container`), image zoom previews, and downloadable `.pkt`/`.sh`/`.zip` lab files.
3. **Full Dual-Locale Synchronization (`SPEC-01` Compliant):**
   - All tour titles, descriptions, button labels, progress counters (`1 / 6`), and launcher menu items dynamically follow VitePress `useData().lang` (`id` vs `en`).
4. **Responsive Desktop & Mobile Adaptation:**
   - Automatically check target element visibility (`getBoundingClientRect()` & `getComputedStyle()`); gracefully skip or fall back to mobile equivalents (e.g., `.VPNavBarHamburger` / `.VPLocalNav`) when desktop-only elements (`.VPNavBarMenu`, `.VPDocAsideOutline`) are hidden on `< 768px` viewports.

---

## 2. Tech Stack

- **Runtime:** Vue 3 SFC (`<script setup lang="ts">`) integrated into VitePress `2.0.0-alpha.15` `DefaultTheme.Layout`
- **Styling & UI Primitives (Zero New Dependencies):**
  - Tailwind CSS v4 (`@tailwindcss/vite` `^4.2.1`) + `tw-animate-css` (`^1.4.0`)
  - Existing stored UI primitives: `Button` (`docs/.vitepress/theme/components/ui/button/`), `Card` (`ui/card/`), `Badge` (`ui/badge/`), and `cn()` (`docs/.vitepress/theme/utils.ts`)
  - Icons: `lucide-vue-next` (`^0.577.0`)
- **Testing:** Vitest (`pnpm test`) + VitePress SSR build (`pnpm docs:build`)

---

## 3. Commands

```bash
# Develop and preview Tour Guide live across desktop & mobile breakpoints
pnpm docs:dev

# Run Tour planner, geometry clamping, and i18n parity tests
pnpm test

# Full VitePress SSR + bundle build check (verifies SSR safety of Layout slots & TourOverlay)
pnpm docs:build

# Preview built site locally
pnpm docs:preview
```

---

## 4. Project Structure

```text
docs/.vitepress/theme/
├── index.ts                              ← Inject TourTrigger (#nav-bar-content-after, #nav-screen-content-after)
│                                            and TourOverlay (#layout-bottom) inside DefaultTheme.Layout
├── style.css                             ← Tour spotlight backdrop/elevation utilities inside .vp-raw
└── features/
    ├── vlsm/components/*.vue             ← Add stable data-tour="..." attributes on calculator sections
    └── tour/
        ├── types.ts                      ← TourTrackId, TourStepDef, ResolvedTourStep, PopoverCoords, StorageState
        ├── data/
        │   └── tourTracks.ts             ← Declarative step definitions (global site, page features, VLSM suite)
        ├── utils/
        │   ├── tourPlanner.ts            ← Route-context detection, element visibility filtering, step ordering
        │   ├── spotlightGeometry.ts      ← Target rect padding, viewport scroll target, popover clamping & arrow side
        │   └── tourStorage.ts            ← SSR-safe localStorage read/write for seen flags per tour track
        ├── composables/
        │   ├── useTourI18n.ts            ← Full id / en tour step copy & UI controls via useData().lang
        │   └── useTourGuide.ts           ← Reactive tour state, keyboard shortcuts (Esc/Left/Right), router jump
        ├── components/
        │   ├── TourLauncher.vue          ← Navbar/mobile button + popover menu ("Site Tour", "Page/VLSM Tour")
        │   ├── TourOverlay.vue           ← Fixed SVG/box-shadow cutout backdrop + highlight ring + Resize/Scroll sync
        │   └── TourPopover.vue           ← Accessible floating Card (title, step badge, body, Prev/Next/Skip/Jump CTA)
        └── __tests__/
            ├── tourPlanner.spec.ts       ← Context matching, hidden-selector filtering, cross-page jump logic
            ├── spotlightGeometry.spec.ts ← Popover auto-flip (top/bottom/left/right) & viewport clamping tests
            └── tourStorage.spec.ts       ← SSR-safe fallback when window/localStorage is unavailable
```

---

## 5. Code Style & Architectural Best Practices

### 5.1 Pure Step Filtering & Viewport Clamping (`features/tour/utils/`)
Keep DOM measurement and step resolution decoupled from Vue templates so Vitest can test edge cases cleanly:

```ts
export interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface PopoverLayout {
  top: number;
  left: number;
  placement: "bottom" | "top" | "center";
}

export function computePopoverLayout(
  target: RectBox | null,
  viewport: { width: number; height: number },
  popoverSize: { width: number; height: number },
  margin = 16
): PopoverLayout {
  if (!target || target.width === 0 || target.height === 0) {
    return {
      top: Math.max(margin, (viewport.height - popoverSize.height) / 2),
      left: Math.max(margin, (viewport.width - popoverSize.width) / 2),
      placement: "center",
    };
  }

  const spaceBelow = viewport.height - (target.top + target.height);
  const preferBottom = spaceBelow >= popoverSize.height + margin;
  const rawTop = preferBottom
    ? target.top + target.height + 12
    : target.top - popoverSize.height - 12;

  const clampedTop = Math.min(
    Math.max(margin, rawTop),
    Math.max(margin, viewport.height - popoverSize.height - margin)
  );
  const centeredLeft = target.left + target.width / 2 - popoverSize.width / 2;
  const clampedLeft = Math.min(
    Math.max(margin, centeredLeft),
    Math.max(margin, viewport.width - popoverSize.width - margin)
  );

  return {
    top: clampedTop,
    left: clampedLeft,
    placement: preferBottom ? "bottom" : "top",
  };
}
```

### 5.2 VitePress `DefaultTheme.Layout` Slot Integration (`docs/.vitepress/theme/index.ts`)
Mount tour UI exclusively inside named VitePress slots without ejecting `DefaultTheme`, and guard all browser listeners (`onMounted`, `onBeforeUnmount`, `window.localStorage`) for VitePress SSR compatibility:

```ts
Layout: () => {
  // ... existing Mermaid watcher ...
  return h(DefaultTheme.Layout, null, {
    "nav-bar-content-after": () => h(TourLauncher, { mode: "navbar" }),
    "nav-screen-content-after": () => h(TourLauncher, { mode: "mobile-menu" }),
    "layout-bottom": () => h(TourOverlay),
  });
}
```

### 5.3 Stable Selector Contract (`data-tour`)
- **VitePress Chrome Selectors (Verified in VitePress `2.0.0-alpha.15`):**
  - `.VPNavBarSearch`, `.VPNavBarMenu`, `.VPNavBarTranslations`, `.VPNavBarAppearance`, `.VPNavBarHamburger`, `.VPSidebar`, `.VPLocalNav`, `.VPDocAsideOutline`.
- **Markdown Content Selectors:**
  - `.mermaid-container` (interactive Mermaid zoom/pan diagrams), `.vp-doc [data-slot='button'][download]` (downloadable `.pkt`/`.sh`/`.zip` files).
- **VLSM Calculator Anchors:**
  - `data-tour="vlsm-network-config"`, `data-tour="vlsm-requirements"`, `data-tour="vlsm-address-map"`, `data-tour="vlsm-allocation-table"`, `data-tour="vlsm-inspector"`, `data-tour="vlsm-export"`.

### 5.4 Surface Palette & Text Containment Rules
- **Natural VitePress Surface Parity:**
  - Tour cards (`TourPopover.vue`) and launcher menus (`TourLauncher.vue`) render with `bg-popover text-popover-foreground border-border` (aligned with VitePress `--vp-c-bg-elv` `#ffffff` in Light mode and `#202127` in Dark mode) and outline trigger buttons inherit `--vp-c-bg` (`#ffffff` / `#1b1b1f`) — avoiding pure black (`#0a0a0a` / `oklch(0.145 0 0)`) blocks.
  - Keep spotlight cutout backdrop balanced (`rgba(15, 17, 23, 0.48)`) so the surrounding documentation surface stays recognizable.
- **Strict Text & Action Containment (`TourPopover.vue`, `TourLauncher.vue`):**
  - Apply `min-w-0`, `box-border`, and `break-words [overflow-wrap:anywhere]` to popover titles, descriptions, badges, and launcher menu text columns so long Indonesian/English copy or continuous path tokens never flood past the box border on desktop (`1440px`) or mobile (`375px`).
  - Allow flex-wrapped badge/header groups (`flex-wrap min-w-0`) and wrapping button labels (`whitespace-normal !h-auto min-h-8 text-center`) inside Tour controls, plus `max-h-[calc(100vh-2rem)] overflow-y-auto overflow-x-hidden` on `TourPopover`.
  - Measure rendered `cardRef` dimensions reactively inside `TourOverlay.vue` after `nextTick()` so `computePopoverLayout` uses actual card height/width rather than static fallback dimensions.

---

## 6. Testing Strategy

- **Vitest Unit Tests (`docs/.vitepress/theme/features/tour/__tests__/`):**
  1. **`tourPlanner.spec.ts`:**
     - Resolves correct default auto-launch track (`site` on standard pages first visit; `vlsm` on `/tools/vlsm` & `/en/tools/vlsm` first visit).
     - Filters out steps whose target selector is absent or has zero bounding box (`width === 0 || height === 0`) — ensuring mobile views skip hidden desktop navbar steps without leaving blank steps.
     - Validates cross-locale Jump-to-VLSM route target (`/tools/vlsm` when `id`, `/en/tools/vlsm` when `en`).
  2. **`spotlightGeometry.spec.ts`:**
     - Verifies bottom vs top auto-flip when target sits near bottom edge of viewport.
     - Verifies horizontal/vertical viewport clamping on narrow `375x812` mobile screens.
     - Falls back cleanly to centered modal placement when `target === null`.
  3. **`tourStorage.spec.ts`:**
     - Verifies `readSeenFlag` / `markTourSeen` / `resetAllTours` work in memory and never throw when `window` or `localStorage` is undefined (SSR) or throws `SecurityError`.
- **VitePress SSR Build Test:** `pnpm docs:build` confirms `TourLauncher` and `TourOverlay` render cleanly in Node SSR without accessing `window` or `document` outside lifecycle hooks.
- **Browser UI & Accessibility Verification:**
  - Verify first-visit auto-launch on `/` and `/tools/vlsm` (and no re-pop after clicking Skip/Finish and reloading).
  - Verify keyboard controls (`Escape` closes, `ArrowRight` advances, `ArrowLeft` goes back, `role="dialog"`, `aria-modal="true"`).
  - Verify both Indonesian and English tour copy switch cleanly when changing locale.
  - Verify `375x812` mobile drawer trigger (`#nav-screen-content-after`) and popover clamping without horizontal page overflow.

---

## 7. Boundaries

- **Always Do:**
  - Use zero external tour libraries — build exclusively with Vue 3, Tailwind CSS v4, `lucide-vue-next`, and stored `ui/` primitives.
  - Guard every `window`, `document`, `localStorage`, and `ResizeObserver` call inside `onMounted` / event callbacks for VitePress SSR safety.
  - Support both `id` and `en` locales reactively via `useData().lang` (`useTourI18n`).
  - Keep `docs/.vitepress/theme/features/tour/__tests__/` excluded from VitePress page builds via `srcExclude`.
- **Ask First:**
  - Adding any third-party tour library (e.g., `driver.js` or `shepherd.js`) instead of the custom Vue 3 engine.
  - Auto-navigating across routes without explicit user confirmation (cross-page jump to `/tools/vlsm` must be an explicit user-triggered button, never an unexpected redirect).
- **Never Do:**
  - Trap user scroll or block page interaction permanently if a target selector fails to mount (always provide `Esc` + visible Close/Skip button).
  - Modify VitePress `node_modules` files.
  - Break existing `ButtonVue`, `VlsmCalc`, or `i18nParity` tests.

---

## 8. Success Criteria

- [ ] First-time visitors see the Site Tour automatically (persistently tracked in `localStorage`), and first-time visitors on `/tools/vlsm` or `/en/tools/vlsm` are offered/launched into the VLSM Calculator Tour.
- [ ] Users can replay or switch between **Site Overview Tour** and **Current Page / VLSM Tour** anytime via the Navbar (`#nav-bar-content-after`) on desktop or Mobile Menu (`#nav-screen-content-after`) on mobile.
- [ ] Tour steps cover all core site features (Search, Nav, Language Switcher ID/EN, Theme Toggle, Sidebar, Outline), page features (Mermaid diagrams, Lab Downloads), and all 6 VLSM Calculator modules (including IPv4 Address Space Map & Binary/CLI Inspector).
- [ ] Every tour label, title, description, and button renders in 100% Indonesian on `/` and 100% English on `/en/`.
- [ ] Popover stays cleanly clamped within desktop (`1440x900`) and mobile (`375x812`) viewports, and hidden desktop targets are gracefully skipped on mobile.
- [ ] All Vitest unit tests (including `tourPlanner`, `spotlightGeometry`, `tourStorage`, VLSM, and `i18nParity`) pass 100%, and `pnpm docs:build` succeeds with zero SSR or dead-link errors.

---

## 9. Implementation Plan & Sprint Tasks

### Phase Order & Dependencies
1. **Tour Domain Types & Pure Utilities + TDD Tests** → 2. **Tour Registry, Composables & ID/EN i18n** → 3. **`data-tour` Anchors on VLSM Components** → 4. **Tour UI Components (`TourPopover`, `TourOverlay`, `TourLauncher`)** → 5. **`theme/index.ts` Layout Integration & CSS Cascade** → 6. **End-to-End Tests, SSR Build & Browser QA**.

### Discrete Sprint Tasks

- [ ] **Task 3.1: Define Tour Types & Pure Utilities (`tourPlanner`, `spotlightGeometry`, `tourStorage`) + Unit Tests**
  - **Acceptance:** `types.ts`, `tourPlanner.ts`, `spotlightGeometry.ts`, and `tourStorage.ts` handle route-context track resolution, hidden-target filtering, viewport popover clamping, and SSR-safe `localStorage` persistence.
  - **Verify:** `pnpm test` runs `tourPlanner.spec.ts`, `spotlightGeometry.spec.ts`, and `tourStorage.spec.ts` and passes 100%.
  - **Files:** `docs/.vitepress/theme/features/tour/types.ts`, `docs/.vitepress/theme/features/tour/utils/{tourPlanner,spotlightGeometry,tourStorage}.ts`, `docs/.vitepress/theme/features/tour/__tests__/{tourPlanner,spotlightGeometry,tourStorage}.spec.ts`.

- [ ] **Task 3.2: Author Tour Tracks & Bilingual (`id`/`en`) Copy (`tourTracks.ts`, `useTourI18n.ts`, `useTourGuide.ts`)**
  - **Acceptance:** Full Indonesian and English definitions for Global Site steps, Guide/Lab page highlights (Mermaid, Downloads), and all 6 VLSM Calculator steps; reactive state supports Next, Prev, Skip, Restart, Escape/Arrow keys, and first-visit auto-start gating + cross-page VLSM Jump CTA.
  - **Verify:** Type checks & `pnpm test` pass; language changes dynamically update active tour strings.
  - **Files:** `docs/.vitepress/theme/features/tour/data/tourTracks.ts`, `docs/.vitepress/theme/features/tour/composables/{useTourI18n,useTourGuide}.ts`.

- [ ] **Task 3.3: Add Semantic `data-tour` Anchors to VLSM Components**
  - **Acceptance:** Add `data-tour` attributes cleanly to `VlsmNetworkConfig`, `VlsmRequirementsEditor`, `VlsmAddressMap`, `VlsmAllocationTable`, `VlsmSubnetInspector`, and `VlsmExportBar` without changing calculator layout or math.
  - **Verify:** `pnpm test` passes and VLSM DOM retains clean layout.
  - **Files:** `docs/.vitepress/theme/features/vlsm/components/*.vue`.

- [ ] **Task 3.4: Build Tour UI Components (`TourPopover.vue`, `TourOverlay.vue`, `TourLauncher.vue`)**
  - **Acceptance:** Spotlight cutout overlay smoothly scrolls to targets and syncs on window resize/scroll; accessible popover (`role="dialog"`) renders step progress, Next/Prev/Skip/Finish/Jump buttons using stored `Button`, `Card`, and `Badge`; `TourLauncher` fits cleanly in desktop navbar and mobile nav drawer.
  - **Verify:** Component styles respect `.vp-raw` CSS cascade rules in both Light and Dark themes.
  - **Files:** `docs/.vitepress/theme/features/tour/components/{TourPopover,TourOverlay,TourLauncher}.vue`, `docs/.vitepress/theme/style.css`.

- [ ] **Task 3.5: Wire Tour Guide into VitePress `DefaultTheme.Layout` (`theme/index.ts`)**
  - **Acceptance:** `docs/.vitepress/theme/index.ts` mounts `TourLauncher` in `#nav-bar-content-after` and `#nav-screen-content-after`, and mounts `TourOverlay` in `#layout-bottom` with clean SSR safety.
  - **Verify:** `pnpm docs:build` exits `0` with zero SSR errors.
  - **Files:** `docs/.vitepress/theme/index.ts`.

- [ ] **Task 3.6: Full Browser Verification (Desktop & Mobile, ID & EN)**
  - **Acceptance:** Verify first-visit auto-launch on `/` and `/tools/vlsm`, persistence after Skip/Complete, Replay via navbar & mobile drawer, Jump to VLSM Tour, and zero console/network errors in Light & Dark modes.
  - **Verify:** `pnpm test`, `pnpm docs:build`, and browser verification checks pass 100%.
  - **Files:** Verification run across `http://127.0.0.1:4173/`.
