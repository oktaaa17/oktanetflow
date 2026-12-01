# Oktanetflow Sprint Specifications Index

> **Workflow Status:** `SPEC-01`, `SPEC-02`, and `SPEC-03` Completed & Verified.

This directory contains the living specifications, technical plans, and sprint task breakdowns for Oktanetflow, authored under `/spec-driven-development` and aligned with [`AGENTS.md`](../../AGENTS.md).

---

## Specifications in This Sprint

| ID | Spec File | Focus Area | Status |
|---|---|---|---|
| **SPEC-01** | [`spec-01-i18n-language-switch.md`](./spec-01-i18n-language-switch.md) | VitePress Language Switch & Full ID/EN Content Standardization | Completed |
| **SPEC-02** | [`spec-02-vlsm-details-calculator.md`](./spec-02-vlsm-details-calculator.md) | VLSM Details Calculator (Modular Vue + shadcn-vue) & `docs/tools/vlsm.md` | Completed |
| **SPEC-03** | [`spec-03-tour-guide.md`](./spec-03-tour-guide.md) | Interactive Context-Aware Site & Feature Tour Guide (`id` / `en`) | Completed |

---

## Sprint Sequencing Overview

1. **Sprint Track A — Foundation & Tooling (`SPEC-02` Core + `SPEC-01` Config)**:
   - Approve dependency addition (`vitest`, `@vue/test-utils` if component unit tests are desired, or `vitest` alone for pure TS + composable tests).
   - Implement `SPEC-02` VLSM domain math utilities, composables, bilingual (`id`/`en`) dictionary, UI primitives, and `<VlsmCalc />` component registered in `docs/.vitepress/theme/index.ts`.
   - Upgrade `docs/tools/vlsm.md` (Indonesian) and create `docs/en/tools/vlsm.md` (English).
   - Restructure `docs/.vitepress/config.mts` so `locales.root` (`id`) and `locales.en` (`en`) own isolated `themeConfig` (`nav`, `sidebar`, `footer`, `lastUpdated`, UI labels).
2. **Sprint Track B — Full Dual-Locale Content Standardization (`SPEC-01`)**:
   - Standardize all 67 root pages (`docs/`) into pure Indonesian prose (preserving standard networking terms like `VLAN`, `Subnet Mask`, `Default Gateway`, `OSPF` with Indonesian explanations).
   - Create complete 1:1 mirrored English documentation under `docs/en/` (67 pages) with `/en/` links and shared/resolved static assets.
   - Audit and fix copy-pasted SEO `head` metadata (`og:title`, `og:description`, `og:image`, `canonical`) and broken Markdown syntax (`<Badge ...>` typos, `deep: outline` -> `outline: deep`).
3. **Sprint Track C — Interactive Site & Feature Tour Guide (`SPEC-03`)**:
   - Build zero-dependency custom Vue 3 Tour Engine under `docs/.vitepress/theme/features/tour/` (`tourPlanner`, `spotlightGeometry`, `tourStorage`, `useTourGuide`, `useTourI18n`, `TourLauncher`, `TourOverlay`, `TourPopover`).
   - Add `data-tour` anchors to VLSM components and mount Tour slots inside `DefaultTheme.Layout` (`#nav-bar-content-after`, `#nav-screen-content-after`, `#layout-bottom`).
   - Verify first-visit auto-launch (`localStorage`), full ID/EN copy, responsive mobile skipping/clamping, and zero SSR/browser errors.
4. **Sprint Verification Gate**:
   - All Vitest VLSM, Tour, and i18n parity tests pass (`pnpm test`).
   - `pnpm docs:build` passes with `ignoreDeadLinks: false` and zero SSR/build errors.

---

## Global Project Boundaries

### Always Do
- Use `pnpm` exclusively (`pnpm docs:dev`, `pnpm docs:build`, `pnpm docs:preview`, `pnpm test`). Never use `npm` or `yarn`.
- Keep all repository files inside `docs/` unless explicitly approved otherwise (per `AGENTS.md`).
- Preserve kebab-case English filenames and sequential `lab-NN-` numbering.
- Maintain 2-space indentation in `.vue` and `.ts` files, semantic line breaks in `.md` files, and `outline: deep` frontmatter.
- Register new global Vue components in `docs/.vitepress/theme/index.ts`.

### Ask First
- Adding any new dependencies to `package.json` (specifically `vitest` and optional type/test helpers such as `vue-tsc` or `@vue/test-utils`).
- Editing `components.json`.
- Moving or reorganizing existing static assets (`.png`, `.pkt`, `.zip`, `.sh`) into `docs/public/` vs referencing them via relative paths from `docs/en/`.
- Modifying `CONTRIBUTING.md` or root `README.md` (currently outside `docs/`).

### Never Do
- Modify `docs/.vitepress/config.mts` nav/sidebar routes without corresponding Markdown files (breaks `ignoreDeadLinks: false`).
- Duplicate business logic or Vue calculator components separately for `id` and `en` (components must dynamically read VitePress `useData().lang`).
- Introduce runtime browser-only globals (`window`, `document`, `navigator`) outside `onMounted` / event handlers (breaks VitePress SSR build).
- Advance to Phase 4 (`IMPLEMENT`) before the human reviews and approves `SPEC-01` and `SPEC-02`.
