# SPEC-04: Multi-Theme Gradient Engine, Reading Typography & Home Page Animations

> **Status:** Completed & Verified (`pnpm test` + `pnpm docs:build` + Live Browser QA)  
> **Scope:** `docs/.vitepress/theme/` (`features/appearance/`, `features/home-fx/`, `style.css`, `index.ts`), `docs/.vitepress/config.mts` (`head` anti-FOUC init), `docs/index.md`, and `docs/en/index.md` (`DefaultTheme.Layout` Home slots).

---

## 1. Objective

### Problem Statement
Oktanetflow currently uses a single static Classic VitePress look (`#ffffff` light / `#1b1b1f` dark), a single sans-serif reading font stack, and static Hero/Feature sections on the home page. Long-form technical readers, dark-room NOC learners, and visual learners benefit from personalized modern gradient/matte themes that stay visually cohesive across every component, comfortable reading typography choices, and subtle domain-themed network animations on landing pages without harming accessibility or performance.

### Goal
Deliver a **cohesive, zero-jank Appearance, Typography, & Home Motion layer** with zero breaking changes to the current default experience:
1. **Preserve `"classic"` as the Default Main Theme:**
   - First-time visitors continue seeing the exact current Classic theme (`#ffffff` light, `#1b1b1f` dark, `#202127` cards, VitePress Indigo accents) unless they opt into another preset.
2. **Curated Multi-Theme Preset Engine (Gradient + Modern, Color-Matched):**
   - Provide 5 curated themes supporting **both Light and Dark modes** via `data-theme-preset="<id>"` on `<html>`:
     1. `classic` *(Default)* — Current Oktanetflow VitePress palette.
     2. `cyber-mesh` — Modern radial navy-cyan mesh gradient dark canvas / frost-ice light canvas with Cyan-Blue accent (`#0ea5e9` / `#38bdf8`).
     3. `aurora-noc` — Deep emerald-teal atmospheric NOC gradient dark canvas / mint-slate light canvas with Emerald accent (`#10b981` / `#34d399`).
     4. `sunset-synth` — Subtle dusky indigo-violet-amber gradient dark canvas / warm sandstone light canvas with Violet-Rose accents.
     5. `nordic-paper` — Low-glare pastel blue-slate (inspired by Nord dark / warm matte paper light) optimized for extended reading.
   - **Full Color-Match Guarantee:** Switching theme + light/dark mode automatically updates VitePress CSS tokens (`--vp-c-bg*`, `--vp-c-brand-*`, `--vp-c-border`, `--vp-c-text-*`), Tailwind/shadcn variables (`--background`, `--card`, `--popover`, `--primary`, `--ring`), home gradient layers, AND triggers Mermaid diagram theme updates (`initMermaid()`).
3. **Multiple Reading Font & Typography Options (`id` & `en`):**
   - Allow readers to pick their prose reading font (`classic-sans` Default, `jakarta` Plus Jakarta Sans, `editorial-serif` Newsreader/Lora, `hyperlegible` Lexend), optional CLI code font (`system-mono` Default vs `jetbrains-mono`), and comfortable text scale (`95%` Compact, `100%` Standard, `110%` Comfortable, `120%` Large).
   - Load optional non-default fonts on demand via stylesheet link (`fonts.googleapis.com` / `fonts.bunny.net`) so default visits incur zero extra font payload.
4. **Animated Home Page (`layout: home` Slots):**
   - **Interactive Network Mesh Background (`HeroNetworkCanvas.vue`):** Subtle animated topology nodes and packet pulses rendered behind `.VPHero`, tinted dynamically by `--vp-c-brand-1` with gentle pointer parallax and automatic `prefers-reduced-motion` pause.
   - **Hero & Feature Polish (`HeroMotionEnhancer.vue`):** Ambient accent glow around `/oktanetflow.png`, staggered reveal transitions on Hero text & `.VPFeature` cards, hover border glow, and an animated live multi-vendor CLI command ticker pill (`Cisco IOS`, `MikroTik`, `Linux`, `VLSM`) with quick jump links.

---

## 2. Tech Stack

- **Runtime:** Vue 3 `<script setup lang="ts">` + CSS Custom Properties (`@theme inline` in `docs/.vitepress/theme/style.css`)
- **Rendering:** Canvas 2D / SVG + CSS Keyframes + IntersectionObserver (`prefers-reduced-motion` aware)
- **Persistence:** SSR-safe `localStorage` (`oktanetflow:appearance:v1`) + tiny inline anti-FOUC script in `docs/.vitepress/config.mts` `head`
- **Testing:** Vitest (`pnpm test`) + VitePress SSR build (`pnpm docs:build`)

---

## 3. Commands

```bash
# Live dev preview across Light/Dark + theme presets + Home animations
pnpm docs:dev

# Run theme, font preset, and storage unit tests
pnpm test

# Full VitePress SSR + static bundle check
pnpm docs:build

# Local production preview check
pnpm docs:preview
```

---

## 4. Project Structure

```text
docs/.vitepress/
├── config.mts                              ← Add tiny inline anti-FOUC script in head restoring data-theme-preset & font attrs
└── theme/
    ├── index.ts                            ← Mount HeroNetworkCanvas / HeroFeature enhancements in home-* slots; sync Mermaid
    ├── style.css                           ← Classic default tokens + [data-theme-preset="..."] Light/Dark palettes & gradient layers
    └── features/
        ├── appearance/
        │   ├── types.ts                    ← ThemePresetId, FontPresetId, MonoFontId, FontScaleId, AppearancePrefs
        │   ├── data/
        │   │   ├── themePresets.ts         ← 5 preset metadata + preview swatches + localized id/en names
        │   │   └── fontPresets.ts          ← Prose/mono font definitions, CSS stacks, on-demand stylesheet URLs
        │   ├── utils/
        │   │   └── appearanceStorage.ts    ← SSR-safe localStorage read/write, DOM attribute/CSS var application, validation
        │   ├── composables/
        │   │   └── useAppearancePrefs.ts   ← Reactive state shared with Study Studio drawer (SPEC-05)
        │   └── __tests__/
        │       └── appearanceStorage.spec.ts
        └── home-fx/
            ├── components/
            │   ├── HeroNetworkCanvas.vue   ← Subtle theme-tinted topology node/packet animation for #home-hero-before
            │   └── HomeCliTicker.vue       ← Animated bilingual quick-CLI & feature pill for #home-hero-info-after
            ├── utils/
            │   └── topologyGraph.ts        ← Deterministic lightweight node/edge generator & packet step helper
            └── __tests__/
                └── topologyGraph.spec.ts
```

---

## 5. Code Style & Architectural Best Practices

### 5.1 Layered Color Token Parity (`[data-theme-preset]`)
Keep `classic` identical to current styling in `:root` and `.dark`. Override presets ONLY via explicit attribute selectors so Tailwind, VLSM cards, Tour Guide cards, and VitePress chrome share the exact same color source of truth:

```css
/* Preserves Classic default unless user picks another preset */
html[data-theme-preset="cyber-mesh"] {
  --vp-c-brand-1: #0284c7;
  --vp-c-brand-2: #0ea5e9;
  --vp-c-brand-3: #0369a1;
  --vp-c-brand-soft: rgba(14, 165, 233, 0.14);
  --okt-page-bg-image: radial-gradient(circle at 15% 10%, rgba(14, 165, 233, 0.12), transparent 42%),
    radial-gradient(circle at 85% 20%, rgba(99, 102, 241, 0.10), transparent 45%);
}

html.dark[data-theme-preset="cyber-mesh"] {
  --vp-c-bg: #0f172a;
  --vp-c-bg-soft: #162033;
  --vp-c-bg-elv: #1a263c;
  --vp-c-bg-alt: #0b1120;
  --vp-c-border: #2a3b57;
  --vp-c-divider: #223049;
  --vp-c-brand-1: #38bdf8;
  --vp-c-brand-2: #0ea5e9;
  --vp-c-brand-soft: rgba(56, 189, 248, 0.16);
  --okt-page-bg-image: radial-gradient(circle at 20% 0%, rgba(56, 189, 248, 0.16), transparent 48%),
    radial-gradient(circle at 85% 15%, rgba(99, 102, 241, 0.14), transparent 50%);
}
```

### 5.2 Dynamic Font Loading Without Default Payload Bloat
Default (`classic-sans` + `system-mono`) injects zero remote CSS links. Selecting `jakarta`, `editorial-serif`, `hyperlegible`, or `jetbrains-mono` lazily appends a single deduped `<link rel="stylesheet" data-okt-font="...">` inside `onMounted` / watcher and updates `--vp-font-family-base`, `--vp-font-family-mono`, and `--okt-doc-font-scale` on `document.documentElement.style` scoped to `.vp-doc` readability without distending navbar or VLSM table cell math.

### 5.3 Reduced-Motion & Low-Power Canvas Discipline
- `HeroNetworkCanvas.vue` checks `window.matchMedia("(prefers-reduced-motion: reduce)")` and stops `requestAnimationFrame` automatically when `reduced-motion` is enabled or `document.hidden === true` (`visibilitychange`), keeping CPU near `0%` in background tabs.
- Canvas node count adapts by viewport width (e.g., `<= 14` nodes on mobile, `<= 28` nodes on desktop) so main-thread frame time stays `< 2ms`.

---

## 6. Testing Strategy

- **Vitest Unit Tests:**
  1. `appearanceStorage.spec.ts`: Validates preset fallback to `"classic"` on corrupted/unknown `localStorage` values, validates SSR no-throw when `window` / `document` are absent, verifies font scale bounds (`0.95`–`1.20`), and checks CSS variable map completeness across all 5 presets (both `light` & `dark` keys present).
  2. `topologyGraph.spec.ts`: Verifies node coordinates stay normalized within bounds `[0, 1]`, edge count matches connected clusters, and tick updates advance packet progress cleanly within `[0, 1]`.
- **VitePress SSR & Build Verification:** `pnpm docs:build` confirms Home slot components and appearance composable render cleanly in Node SSR.
- **Browser QA (Desktop & Mobile, Light & Dark):**
  - Verify initial fresh load shows `"classic"` theme untouched (`#ffffff` light / `#1b1b1f` dark).
  - Switch across all 5 theme presets in Dark & Light modes and inspect `.VPHero`, `.VPNav`, `<VlsmCalc />`, `<TourPopover />`, and `.mermaid-container` contrast.
  - Switch prose & mono fonts and font scale (`Compact` vs `Large`) on `/guide/introduction` and `/tools/vlsm` confirming layout integrity.

---

## 7. Boundaries

- **Always Do:**
  - Keep `"classic"` as the out-of-the-box default preset.
  - Ensure every theme preset preserves WCAG AA contrast (`>= 4.5:1`) for prose, links, CLI code blocks, VLSM badges, and Tour popovers.
  - Guard all `window`, `document`, `matchMedia`, and `requestAnimationFrame` usage inside lifecycle hooks for SSR safety.
- **Ask First:**
  - Bundling self-hosted `@fontsource/*` npm packages in `package.json` vs lazy CDN font links.
  - Modifying existing prose content or Markdown structure on `docs/index.md` / `docs/en/index.md` outside Home Layout slots.
- **Never Do:**
  - Break `<VlsmCalc />` 8-hue Address Space Map legibility or reintroduce pitch-black `oklch(0.145 0 0)` card regressions.
  - Run unbounded `requestAnimationFrame` animations when the tab is hidden or `prefers-reduced-motion: reduce` is set.

---

## 8. Success Criteria

- [ ] First-time load preserves the `"classic"` theme by default (`data-theme-preset="classic"` or unset).
- [ ] Users can switch cleanly among all 5 color-matched themes (`Classic`, `Cyber Mesh`, `Aurora NOC`, `Sunset Synth`, `Nordic Paper`) in both Light and Dark modes, with gradients and matching surfaces reflected consistently across docs, VLSM cards, and Tour popovers.
- [ ] Users can switch prose font (`Classic Sans`, `Plus Jakarta Sans`, `Editorial Serif`, `Hyperlegible`), mono font, and reading scale (`95%`–`120%`), persisted across reloads.
- [ ] Home page renders smooth interactive network topology packet animations behind `.VPHero`, logo ambient glow, staggered `.VPFeature` reveals, and localized CLI ticker while respecting `prefers-reduced-motion`.
- [ ] All Vitest unit tests, `pnpm docs:build`, and browser visual inspections pass with `0` console/SSR errors.

---

## 9. Open Questions

1. **Font Loading Method:** Confirm whether lazy on-demand CDN `<link>` (Google Fonts / Bunny Fonts, `0` bundle size when unused) is preferred, or whether offline self-hosted `@fontsource/*` dependencies should be installed via `pnpm`.

---

## 10. Implementation Plan & Sprint Tasks

- [ ] **Task 4.1: Appearance Types, Preset Registries & SSR-Safe Storage + Tests**
  - **Acceptance:** `types.ts`, `themePresets.ts`, `fontPresets.ts`, `appearanceStorage.ts`, and `useAppearancePrefs.ts` validate all presets/fonts and pass Vitest.
  - **Verify:** `pnpm test` runs `appearanceStorage.spec.ts` cleanly.
  - **Files:** `docs/.vitepress/theme/features/appearance/{types,data/*,utils/*,composables/*}.ts`, `__tests__/appearanceStorage.spec.ts`.

- [ ] **Task 4.2: Author Color-Matched Gradient Theme Tokens & Typography CSS (`style.css` & Anti-FOUC Head)**
  - **Acceptance:** All 5 Light + Dark presets harmonize `--vp-c-*`, `--background`, `--card`, `--popover`, `--primary`, and `--okt-page-bg-image`, leaving `"classic"` pixel-identical to current design; typography vars apply cleanly to `.vp-doc`.
  - **Verify:** Visual verification in Light & Dark modes across `/`, `/guide/introduction`, and `/tools/vlsm`.
  - **Files:** `docs/.vitepress/theme/style.css`, `docs/.vitepress/config.mts`, `docs/.vitepress/theme/index.ts`.

- [ ] **Task 4.3: Build Home Page Motion Components (`HeroNetworkCanvas.vue`, `HomeCliTicker.vue`) + Tests**
  - **Acceptance:** Canvas mesh packet flow + staggered hero/feature reveal + bilingual CLI ticker render smoothly in `#home-hero-before` / `#home-hero-info-after` and pause on `prefers-reduced-motion` / hidden tab.
  - **Verify:** `pnpm test` (`topologyGraph.spec.ts`), `pnpm docs:build`, and desktop/mobile Home verification (`60fps` smooth, zero layout shift).
  - **Files:** `docs/.vitepress/theme/features/home-fx/**`, `docs/.vitepress/theme/index.ts`.
