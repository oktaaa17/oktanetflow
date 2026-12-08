# Oktanetflow Sprint Specifications Index

> **Workflow Status:** `SPEC-01` – `SPEC-11` Completed & Verified.

This directory contains the living specifications, technical plans, and sprint task breakdowns for Oktanetflow, authored under `/spec-driven-development` and aligned with [`AGENTS.md`](../../AGENTS.md).

---

## Specifications Overview

| ID | Spec File | Focus Area | Status |
|---|---|---|---|
| **SPEC-01** | [`spec-01-i18n-language-switch.md`](./spec-01-i18n-language-switch.md) | VitePress Language Switch & Full ID/EN Content Standardization | Completed |
| **SPEC-02** | [`spec-02-vlsm-details-calculator.md`](./spec-02-vlsm-details-calculator.md) | VLSM Details Calculator (Modular Vue + shadcn-vue) & `docs/tools/vlsm.md` | Completed |
| **SPEC-03** | [`spec-03-tour-guide.md`](./spec-03-tour-guide.md) | Interactive Context-Aware Site & Feature Tour Guide (`id` / `en`) | Completed |
| **SPEC-04** | [`spec-04-themes-typography-home-fx.md`](./spec-04-themes-typography-home-fx.md) | Multi-Theme Gradient Engine (`classic` Default), Reading Typography & Home Animations | Completed |
| **SPEC-05** | [`spec-05-study-studio-audio-tts.md`](./spec-05-study-studio-audio-tts.md) | Unified Study Studio Dock — Lo-Fi Study Music Player & Text-to-Voice Article Reader | Completed |
| **SPEC-06** | [`spec-06-youtube-cards-power-tools.md`](./spec-06-youtube-cards-power-tools.md) | YouTube Guide Embed Cards, Lab Progress Tracker, Multi-Vendor CLI Tool & Quick Quizzes | Completed |
| **SPEC-07** | [`spec-07-rj45-companion-donations.md`](./spec-07-rj45-companion-donations.md) | Desktop-Only Bottom RJ-45 Companion Pet & Open Donations / QRIS Support Hub | Completed |
| **SPEC-08** | [`spec-08-peaceful-beginner-space.md`](./spec-08-peaceful-beginner-space.md) | Peaceful Self-Paced Beginner Learning Space (Zen Mode, Glossary, Resume, Study Notes & Break Chime) | Completed |
| **SPEC-09** | [`spec-09-proxmox-vm-creator-tui.md`](./spec-09-proxmox-vm-creator-tui.md) | Proxmox VM Creator TUI Bilingual Lab (`lab-06`) & `config.mts` Sidebar Registration | Completed |
| **SPEC-10** | [`spec-10-v2-multi-subdomain-migration.md`](./spec-10-v2-multi-subdomain-migration.md) | Oktaflow v2.0.0 Multi-Subdomain Ecosystem Migration (`oktaflow.web.id`) & Dynamic Binding | Completed |
| **SPEC-11** | [`spec-11-active-grind-and-field-isolation.md`](./spec-11-active-grind-and-field-isolation.md) | Active Grind Content (`net` Junos, `sys`, `host`, `fit`) & Field Isolation Polish | Completed |

---

## Next Phase Sequencing (`SPEC-07` → `SPEC-08`)

1. **Phase 1 — Companion & Open Support (`SPEC-07`):** Build the desktop-only (`>= 1024px`) bottom-sticky RJ-45 walking animation + Study Studio toggle, and launch `/about/support` & `/en/about/support` with configurable QRIS frame (`/qris-oktanetflow.png`) and Saweria/Trakteer/Ko-fi/GitHub cards.
2. **Phase 2 — Peaceful Beginner Experience (`SPEC-08`):** Build Zen Reading Mode, 15m/25m hydration break prompt, Beginner 5-Step Roadmap + Resume Last Lesson banner, `/tools/glossary` + Quick Glossary Studio lookup, and per-page private Study Notes / Comfort Pacing cards.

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
