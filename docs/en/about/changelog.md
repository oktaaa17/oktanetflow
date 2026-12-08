---
outline: deep
---

# Changelog & Git History Tracker

Complete change history of **Oktanetflow**, systematically tracked from the repository Git commit log by **commit hash**, **branch**, **pull request**, and **date** (`UTC+07:00` / WIB), alongside the architectural rationale behind key shifts.

## Repository Tracking Snapshot

| Metric | Value | Notes |
|---|---|---|
| **Total Recorded Commits** | **266 commits** | 169 standard commits + 97 merge commits (excluding 2 local `refs/stash` objects on `2026-04-22`) |
| **Branch Coverage** | **34 branches** | `main`, `development`, `development-migration-v2`, `staging`, and 30 `feature/*` branches (+ local pointer `br` at `39f4dbf`) |
| **Active Timeline** | **2026-01-22 to 2026-12-08** | 44+ active commit dates across 8 development phases |
| **Integration & Release** | **`v2.0.0` on `main` (PR #96) · `SPEC-11` Active** | Previous release [`v1.0.0-beta`](https://github.com/Dimas-oktavian17/oktanetflow/releases/tag/v1.0.0-beta) → **`v2.0.0`** (`oktaflow.web.id` multi-subdomain + Active Grind UGC) |

### Branching Workflow

```mermaid
flowchart LR
  F["feature/* Branches"] -->|"Feature PRs (#1 - #93)"| D["development"]
  D -->|"Phase 1-3 Staging (#10 - #71)"| S["staging"]
  S -->|"Release PRs to main"| M["main (Production)"]
  D -->|"Direct Release PRs (#2-#7, #68, #73-#94)"| M
  M -->|"Hotfixes, Scanners v2 & SPEC-04..08"| M
```

## Architectural Decisions & Rationale

Beyond listing commits, this section records *why* pivotal engineering decisions were made across Oktanetflow's evolution.

### 1. Repository Hygiene, VitePress 2.0 & Mermaid Adoption (Jan – Feb 2026)
- **Context**: Initial setup (`3fb5207`) accidentally tracked `node_modules/` and `.vitepress/cache/` alongside folder names containing spaces (`layer 2`, `layer 3`).
- **Decision**: Cleaned tracking via `.gitignore` (`06b0296`, `f1137ab`, `14df9df`), normalized directories to kebab-case (`febed63`), and added `vitepress-mermaid-renderer` (`81ff6d8`).
- **Consequence**: Fast builds, clean Git diffs, and declarative Mermaid diagrams embedded directly inside Markdown guides.

### 2. UI Component Stack (`shadcn-vue` + Tailwind CSS v4) & Interactive Media (Mar 2026)
- **Context**: Lab guides needed downloadable `.pkt`/`.unl` attachments and zoomable topology diagrams without brittle inline HTML.
- **Decision**: Adopted Tailwind CSS v4, `class-variance-authority`, `reka-ui`, `ButtonVue` (`7d517f2`), `@davidingplus/vitepress-image-viewer` (`4b32189`), and VitePress local search (`cfc943b`).

### 3. Lab Slug Standardization & Strict Dead-Link Gate (`PR #89`, Oct 2026)
- **Context**: Rapid growth across Cisco, MikroTik, Proxmox, and Dell labs introduced inconsistent filenames and missing category index pages.
- **Decision**: Codified conventions in `AGENTS.md` (`d7b0bcb`), standardized all lab paths to `lab-NN-{slug}.md` (`d07565f`, `54513dd`), added missing `index.md` pages, and enabled `ignoreDeadLinks: false` (`83136da`).

### 4. `docs/public/` Asset Consolidation & 1:1 ID/EN Parity (`SPEC-01`, Dec 2026)
- **Context**: An early `feature/internalization` attempt (`PR #1`) left `/en/` stale while 25 static `.pkt`/`.png`/`.sh` assets lived inside Indonesian doc subdirectories.
- **Decision**: Relocated shared static assets to `docs/public/` (`c390099`), standardized 67 root Indonesian pages and 67 mirrored `/en/` pages, and added `i18nParity.spec.ts` (`ddb3f0a`) in Vitest.

### 5. Superseding Unmerged `feature/tools/vlsm` with Modular `SPEC-02` (Apr vs Dec 2026)
- **Context**: Branch `feature/tools/vlsm` (`42b2257`–`f31fb56`) attempted to port a legacy Pinia + `@unovis/vue` + `vue-json-excel3` app, introducing heavy external dependencies and SSR friction.
- **Decision**: Left `feature/tools/vlsm` unmerged and implemented `SPEC-02` (`b21a04b`, `ad43072`) with pure TypeScript IPv4 math/allocator utilities, zero extra runtime packages, and native `useData().lang` bilingual support in [`/en/tools/vlsm`](/en/tools/vlsm).

### 6. Local-First Learning Ecosystem (`SPEC-03`–`SPEC-08`) & `.deb`/`.rhel` v2 Scanners (Nov – Dec 2026)
- **Decision**: Kept `classic` as default theme while layering opt-in gradient themes, zero-copyright Web Audio Lo-Fi + browser TTS Study Studio, lazy-loaded YouTube facade cards, local-storage progress/notes, desktop RJ-45 companion, and QRIS open donations ([`/en/about/support`](/en/about/support)). Simultaneously split server hardware scanning into dedicated `.deb` and `.rhel` v2 scripts.

### 7. Multi-Subdomain Ecosystem Migration `oktaflow.web.id` (`v1.0.0-beta` → `v2.0.0`, Dec 2026)
- **Context**: Expanding notes across multiple disciplines (Networking, Sysadmin, Hosting, Data Engineering, Motion Editing, and Fitness) inside a single navigation tree dilutes focus, whereas splitting into 7 separate repositories duplicates dependencies and slows UI maintenance.
- **Decision (`SPEC-10`)**:
  - Kept `docs/` completely intact for `net.oktaflow.web.id` and legacy fallback (`oktanetflow.vercel.app`) without altering existing networking content or directory structure.
  - Added `sites/{root,sys,host,data,edit,fit}/` sharing one unified VitePress 2 + Tailwind CSS v4 + Reka UI theme (`docs/.vitepress/theme/`), complete with `SubdomainSwitcher.vue` and WIP (`soon`) fallback banners.
  - Isolated content data packs only (companion sprites/quotes, Lo-Fi track playlists, glossary, quick quizzes, CLI comparator, beginner roadmap, home CLI ticker, video catalog, tour welcome copy, and per-field `localStorage` namespacing while keeping `oktanetflow:*` intact on `net`).
  - Bound `*.oktaflow.web.id` dynamically to one Vercel project via Cloudflare wildcard DNS (`*`) + Cloudflare Worker edge router (`infra/cloudflare/worker.ts`) and `vercel.json`.

## Branch Tracking Index (All 34 Branches)

Use this matrix to track every branch in the repository, its merge status on `main`, active commit dates, associated PRs, and direct jump links to the full commit ledger.

| Branch | Status | Date Range | Commits (Std / Merge) | Pull Requests | Timeline Section |
|---|---|---|---|---|---|
| `feature/spec-11-active-grind` | <Badge type="tip" text="SPEC-11 Active" /> | 2026-12-08 | `SPEC-11` Active Grind UGC & Isolated Hero | - | [View phase 8](#phase-8-active-grind-ugc-isolated-hero-cross-subdomain-tracks-spec-11-december-2026) |
| `development-migration-v2` | <Badge type="tip" text="Merged (PR #96)" /> | 2026-12-08 | `1058bb5` / `SPEC-10` | PR #96 | [View phase 7](#phase-7-multi-subdomain-ecosystem-migration-v1-0-0-beta-→-v2-0-0-december-2026) |
| `main` | <Badge type="info" text="Production" /> | 2026-01-22 .. 2026-12-02 | 77 (44 / 33) | PR #2–#94 | [View commits](#2026-12-02-·-main-—-spec-04-to-spec-08-sprint-pull-backup-optimization) |
| `development` (incl. local `br`) | <Badge type="info" text="Integration" /> | 2026-02-04 .. 2026-12-02 | 69 (25 / 44) | PR #1–#94 | [View commits](#2026-12-02-·-feature-languages-→-development-→-main-pr-93-pr-94-—-spec-01–03) |
| `staging` | <Badge type="warning" text="18 Merged · 1 Local" /> | 2026-03-06 .. 2026-08-10 | 19 (1 / 18) | PR #10–#71 | [View commits](#2026-07-28-to-2026-08-10-·-feature-dynamic-routing-development-staging-→-main-pr-68–-71-main) |
| `feature/languages` | <Badge type="tip" text="Merged" /> | 2026-12-02 | 17 (17 / 0) | #93 | [View commits](#2026-12-02-·-feature-languages-→-development-→-main-pr-93-pr-94-—-spec-01–03) |
| `feature/infra/linux/labs/bash` | <Badge type="tip" text="Merged" /> | 2026-08-27 .. 2026-12-01 | 14 (14 / 0) | #91, #87, #85, #75 | [View commits](#2026-12-01-·-feature-infra-linux-labs-bash-→-development-→-main-pr-91-pr-92) |
| `feature/tools/sshm` | <Badge type="tip" text="Merged" /> | 2026-11-26 | 1 (1 / 0) | #90 | [View commits](#2026-11-26-·-main-feature-tools-sshm-pr-90) |
| `feature/infra/vm/labs/proxmox-automation` | <Badge type="tip" text="Merged" /> | 2026-09-14 .. 2026-10-12 | 3 (3 / 0) | #82, #78, #77 | [View commits](#2026-09-14-to-2026-10-12-·-feature-infra-vm-labs-→-development-→-main-pr-77–-83) |
| `feature/infra/vm/labs/proxmox/almalinux` | <Badge type="tip" text="Merged" /> | 2026-09-30 | 1 (1 / 0) | #80 | [View commits](#2026-09-14-to-2026-10-12-·-feature-infra-vm-labs-→-development-→-main-pr-77–-83) |
| `feature/labs/cisco/routers` | <Badge type="tip" text="Merged" /> | 2026-04-14 .. 2026-08-25 | 4 (4 / 0) | #72, #37 | [View commits](#2026-08-25-to-2026-08-27-·-feature-labs-cisco-routers-feature-infra-linux-labs-bash-pr-72–-76) |
| `feature/dynamic-routing` | <Badge type="tip" text="Merged" /> | 2026-04-08 .. 2026-08-09 | 5 (4 / 1) | #69, #33 | [View commits](#2026-07-28-to-2026-08-10-·-feature-dynamic-routing-development-staging-→-main-pr-68–-71-main) |
| `feature/infra/software/labs/spss-amos-crack` | <Badge type="tip" text="Merged" /> | 2026-06-30 | 2 (2 / 0) | #67 | [View commits](#2026-06-16-to-2026-06-30-·-ubuntu-dell-r620-r630-spss-amos-pr-62–-67) |
| `feature/infra/linux/labs/ubuntu` | <Badge type="tip" text="Merged" /> | 2026-05-08 .. 2026-06-30 | 6 (6 / 0) | #66, #62, #58 | [View commits](#2026-06-16-to-2026-06-30-·-ubuntu-dell-r620-r630-spss-amos-pr-62–-67) |
| `feature/infra/server/labs/server-dell-r620-r630` | <Badge type="tip" text="Merged" /> | 2026-04-17 .. 2026-06-16 | 3 (3 / 0) | #63, #51, #48 | [View commits](#2026-06-16-to-2026-06-30-·-ubuntu-dell-r620-r630-spss-amos-pr-62–-67) |
| `feature/infra/software/labs/open-vpn` | <Badge type="tip" text="Merged" /> | 2026-05-13 | 2 (2 / 0) | #59 | [View commits](#2026-05-08-to-2026-05-13-·-open-vpn-convert-partitions-ubuntu-pr-57–-61) |
| `feature/infra/software/labs/convert-partitions` | <Badge type="tip" text="Merged" /> | 2026-05-08 | 2 (2 / 0) | #57 | [View commits](#2026-05-08-to-2026-05-13-·-open-vpn-convert-partitions-ubuntu-pr-57–-61) |
| `feature/infra/software/labs/microsoft-office` | <Badge type="tip" text="Merged" /> | 2026-04-22 | 1 (1 / 0) | #54 | [View commits](#2026-04-14-to-2026-04-22-·-proxmox-vm-ssh-dell-idrac-debian-ms-office-cisco-static-pr-37–-56) |
| `feature/infra/linux/labs/ssh` | <Badge type="tip" text="Merged" /> | 2026-04-15 | 1 (1 / 0) | #45 | [View commits](#2026-04-14-to-2026-04-22-·-proxmox-vm-ssh-dell-idrac-debian-ms-office-cisco-static-pr-37–-56) |
| `feature/infra/vm/labs/promox/ubuntu` | <Badge type="tip" text="Merged" /> | 2026-04-14 .. 2026-04-15 | 2 (2 / 0) | #42, #39 | [View commits](#2026-04-14-to-2026-04-22-·-proxmox-vm-ssh-dell-idrac-debian-ms-office-cisco-static-pr-37–-56) |
| `feature/infra/vm/labs/promox/mikrotik` | <Badge type="tip" text="Merged" /> | 2026-04-14 | 1 (1 / 0) | #38 | [View commits](#2026-04-14-to-2026-04-22-·-proxmox-vm-ssh-dell-idrac-debian-ms-office-cisco-static-pr-37–-56) |
| `feature/labs/mikrotik/routers` | <Badge type="tip" text="Merged" /> | 2026-04-08 | 1 (1 / 0) | #36 | [View commits](#2026-04-03-to-2026-04-09-·-routing-static-dynamic-routing-mikrotik-os-installation-pr-28–-36) |
| `feature/static-routing` | <Badge type="tip" text="Merged" /> | 2026-04-07 | 1 (1 / 0) | #32 | [View commits](#2026-04-03-to-2026-04-09-·-routing-static-dynamic-routing-mikrotik-os-installation-pr-28–-36) |
| `feature/tools/os_installation` | <Badge type="tip" text="Merged" /> | 2026-04-07 | 2 (2 / 0) | #29 | [View commits](#2026-04-03-to-2026-04-09-·-routing-static-dynamic-routing-mikrotik-os-installation-pr-28–-36) |
| `feature/routing` | <Badge type="tip" text="Merged" /> | 2026-04-03 | 1 (1 / 0) | #28 | [View commits](#2026-04-03-to-2026-04-09-·-routing-static-dynamic-routing-mikrotik-os-installation-pr-28–-36) |
| `feature/tools/rdp_wrapper` | <Badge type="tip" text="Merged" /> | 2026-03-29 | 2 (2 / 0) | #25 | [View commits](#2026-03-28-to-2026-03-29-·-mikrotik-capstone-rdp-wrapper-pr-22–-27) |
| `feature/labs/mikrotik/capstone` | <Badge type="tip" text="Merged" /> | 2026-03-28 | 2 (2 / 0) | #22 | [View commits](#2026-03-28-to-2026-03-29-·-mikrotik-capstone-rdp-wrapper-pr-22–-27) |
| `feature/labs/vlans` | <Badge type="tip" text="Merged" /> | 2026-03-12 .. 2026-03-16 | 6 (6 / 0) | #19, #16 | [View commits](#2026-03-06-to-2026-03-16-·-vlans-stp-labs-switch-labs-vlans-shadcn-vue-pr-8–-21) |
| `feature/labs/switch` | <Badge type="tip" text="Merged" /> | 2026-03-11 | 4 (4 / 0) | #15 | [View commits](#2026-03-06-to-2026-03-16-·-vlans-stp-labs-switch-labs-vlans-shadcn-vue-pr-8–-21) |
| `feature/stp` | <Badge type="tip" text="Merged" /> | 2026-03-10 | 1 (1 / 0) | #12 | [View commits](#2026-03-06-to-2026-03-16-·-vlans-stp-labs-switch-labs-vlans-shadcn-vue-pr-8–-21) |
| `feature/vlans` | <Badge type="tip" text="Merged" /> | 2026-03-06 | 1 (1 / 0) | #8 | [View commits](#2026-03-06-to-2026-03-16-·-vlans-stp-labs-switch-labs-vlans-shadcn-vue-pr-8–-21) |
| `feature/switch-consepts` | <Badge type="tip" text="Merged" /> | 2026-02-15 | 1 (1 / 0) | #6 | [View commits](#2026-02-05-to-2026-02-15-·-feature-tcp-udp-feature-switch-consepts-pr-4–-7) |
| `feature/tcp-udp` | <Badge type="tip" text="Merged" /> | 2026-02-05 .. 2026-02-14 | 7 (6 / 1) | #4 | [View commits](#2026-02-05-to-2026-02-15-·-feature-tcp-udp-feature-switch-consepts-pr-4–-7) |
| `feature/internalization` | <Badge type="tip" text="Merged" /> | 2026-02-04 | 4 (4 / 0) | #1 | [View commits](#2026-02-04-to-2026-02-05-·-tag-v1-0-0-beta-initial-i18n-core-pages-pr-1–-3) |
| `feature/tools/vlsm` | <Badge type="warning" text="Unmerged" /> | 2026-04-01 .. 2026-04-06 | 3 (3 / 0) | - | [View commits](#2026-04-01-to-2026-04-06-·-feature-tools-vlsm-unmerged-superseded-by-spec-02) |

## Phase 8: Active Grind UGC, Isolated Hero & Cross-Subdomain Tracks (`SPEC-11`, December 2026)

### 2026-12-08 · feature/spec-11-active-grind — `SPEC-11` Sprint

- **Isolated Hero Canvas & Progress Tracks**: Added `resolveHeroMotif()` in `topologyGraph.ts` and `HeroNetworkCanvas.vue` (7 distinct motifs: `network-mesh`, `portal-constellation`, `sys-matrix`, `host-cluster`, `data-pipeline`, `edit-waveform`, `fit-pulse`) and extended `trackRegistry.ts` + `TrackProgressSummary.vue` for `sys`, `host`, and `fit`.
- **Active Grind UGC Structure & Templates**: Populated bilingual (`id`/`en`) author-ready templates for **JNCIA-Junos** (`docs/ecosystem/juniper/`), **Sysadmin/Ansible** (`sites/sys/`), **Proxmox ZFS/Cloudflare/Post-Mortems** (`sites/host/`), and **Hypertrophy/Meal Prep** (`sites/fit/`), plus the Active Grind Sprint highlight on `sites/root/hub/`.

## Phase 7: Multi-Subdomain Ecosystem Migration (`v1.0.0-beta` → `v2.0.0`, December 2026)

### 2026-12-08 · development-migration-v2 → main (PR #96 — `1058bb5`)

- **Main Integration & Cloudflare Config**: Merged into `main` via **PR #96** (`1058bb5`) including `wrangler.toml` (`2ab2730`), lazy multi-port dev gateway `scripts/dev-hub.mjs` (`pnpm dev:all`), and `scripts/preview-hub.mjs` (`pnpm preview:all`).

- **Version Upgrade (`beta` → `v2.0.0`)**: Replaced the `Versi Beta` / `Beta Version` footer branding and rolled out the **Single Codebase, Multi-Subdomain** architecture for `oktaflow.web.id` with zero changes to original `docs/` content.
- **Shared Platform & Switcher**: Added `docs/.vitepress/shared/` (`subdomains.ts`, `contentResolver.ts`, `createFieldConfig.ts`), navbar `SubdomainSwitcher.vue` (Reka UI), and `WipBanner.vue`.
- **Content-Based Isolation**: Isolated companion sprites & quotes (`companion/`), Lo-Fi track metadata (`study-studio/lofi/`), Glossary/Quiz/CLI Matrix/Roadmap (`learning/`), Home CLI ticker, video catalog, tour copy (`tour/`), and per-field `localStorage` keys (default fallback to `net`).
- **Field Scaffolding & Dynamic Deployment**: Added `sites/{root,sys,host,data,edit,fit}/` with 1:1 `id`/`en` parity and WIP (`soon`) fallbacks, `scripts/switch.mjs` & `scripts/build-vercel.mjs`, `vercel.json` (`oktanetflow.vercel.app` → `net` fallback), and Cloudflare wildcard Worker `infra/cloudflare/worker.ts`.

## Phase 6: Bilingual Architecture, Interactive Suite (SPEC-01–08) & Proxmox Bash TUI (December 2026)

### 2026-12-02 · main — SPEC-04 to SPEC-08 Sprint & Pull Backup Optimization

- **Context & Rationale**: Transformed Oktanetflow into a calm, interactive self-paced learning environment without imposing heavy external payloads on first-time visitors (`classic` remains the default theme, zero-copyright Web Audio synth powers Lo-Fi audio, native `window.speechSynthesis` drives TTS, and `localStorage` stores progress/notes locally).
- **Added (`SPEC-04`–`SPEC-08`)**: 5-preset gradient theme & typography engine (`features/appearance/`), animated hero topology & CLI ticker (`features/home-fx/`), Study Studio Lo-Fi + article TTS reader (`features/study-studio/`), lazy-facade YouTube embed cards (`features/videos/`), lab mastery tracker, quick quizzes, multi-vendor CLI comparator (`/en/tools/cli-reference`), beginner glossary (`/en/tools/glossary`), Zen reading mode, 5-step beginner roadmap, desktop RJ-45 companion (`features/companion/`), and open QRIS support hub (`/en/about/support`).
- **Fixed & Tested**: Optimized `pve-pull-backup.sh` (`fff1bca`), tuned Vitest pool limits, added unit tests across every new feature module, and updated `i18nParity.spec.ts` file count.

| Commit | Date & Time (WIB) | Origin Branch | PR Chain | Type | Author | Commit Message |
|---|---|---|---|---|---|---|
| [`d278ad3`](https://github.com/Dimas-oktavian17/oktanetflow/commit/d278ad30b64712a972259e94379d20965400b607) | 2026-12-02 06:14 | `main` | - | Commit | Dimas-oktavian17 | `chore(nav): register new tools, support routes, and appearance pre-paint script` |
| [`1cf071d`](https://github.com/Dimas-oktavian17/oktanetflow/commit/1cf071d56fdb6116709b21f72858414cd1e7f000) | 2026-12-02 06:14 | `main` | - | Commit | Dimas-oktavian17 | `test(i18n): update minimum parity file count for new bilingual pages` |
| [`5ca7404`](https://github.com/Dimas-oktavian17/oktanetflow/commit/5ca740475499905b826dc2f617d5e5a543b2d294) | 2026-12-02 06:14 | `main` | - | Commit | Dimas-oktavian17 | `docs(ecosystem,infra): embed TrackProgressSummary and VideoGrid in ID/EN overview pages` |
| [`bfa65cd`](https://github.com/Dimas-oktavian17/oktanetflow/commit/bfa65cd6f5f18d824635ec2e8f01510ba4d13fed) | 2026-12-02 06:14 | `main` | - | Commit | Dimas-oktavian17 | `docs(guide): embed BeginnerPathCard, VideoGrid, and QuickQuiz in ID/EN theory guides` |
| [`4c61de9`](https://github.com/Dimas-oktavian17/oktanetflow/commit/4c61de9c385772088aa7e53a713f5c70b5db4193) | 2026-12-02 06:14 | `main` | - | Commit | Dimas-oktavian17 | `docs(about): add Indonesian and English QRIS support pages` |
| [`f4542e9`](https://github.com/Dimas-oktavian17/oktanetflow/commit/f4542e9fb09af2574b5377d7e04158a7d9e82dea) | 2026-12-02 06:14 | `main` | - | Commit | Dimas-oktavian17 | `docs(tools): add CLI comparator, beginner glossary, and English sshm docs` |
| [`b91d790`](https://github.com/Dimas-oktavian17/oktanetflow/commit/b91d79027c6d730fd02bfe080ce4af54146512b0) | 2026-12-02 06:14 | `main` | - | Commit | Dimas-oktavian17 | `feat(theme): wire Study Studio, Appearance, Companion, and Learning components in layout` |
| [`f7879d5`](https://github.com/Dimas-oktavian17/oktanetflow/commit/f7879d5119a76dac12500f4bdeb3c8c4a0876bb3) | 2026-12-02 06:14 | `main` | - | Commit | Dimas-oktavian17 | `feat(tour): extend interactive tour tracks for Study Studio and new tools` |
| [`67f0fcc`](https://github.com/Dimas-oktavian17/oktanetflow/commit/67f0fcc6920bd424113070afbc3a582629812d8b) | 2026-12-02 06:13 | `main` | - | Commit | Dimas-oktavian17 | `test(support): add unit tests for support donation configuration` |
| [`fd419c2`](https://github.com/Dimas-oktavian17/oktanetflow/commit/fd419c2f69e50c07be2a8c4937b1f0f4844b52e3) | 2026-12-02 06:13 | `main` | - | Commit | Dimas-oktavian17 | `feat(support): add open donations and QRIS support hub component` |
| [`9474ca6`](https://github.com/Dimas-oktavian17/oktanetflow/commit/9474ca6ec4b865c2221d8286d6e4c28f3539ef2e) | 2026-12-02 06:13 | `main` | - | Commit | Dimas-oktavian17 | `test(companion): add unit tests for RJ-45 companion physics and bounds` |
| [`17370ca`](https://github.com/Dimas-oktavian17/oktanetflow/commit/17370caec52905a45ab2814c0504f73e7d6d205f) | 2026-12-02 06:13 | `main` | - | Commit | Dimas-oktavian17 | `feat(companion): add desktop RJ-45 companion pet, physics, and state` |
| [`3b1b8ab`](https://github.com/Dimas-oktavian17/oktanetflow/commit/3b1b8ab6e25863744be496b6935f41c8b4983571) | 2026-12-02 06:13 | `main` | - | Commit | Dimas-oktavian17 | `test(learning): add unit tests for CLI templates, glossary search, lab progress, and notes storage` |
| [`3b50895`](https://github.com/Dimas-oktavian17/oktanetflow/commit/3b5089542e58cb727d2aece8f9dab60cb986f359) | 2026-12-02 06:13 | `main` | - | Commit | Dimas-oktavian17 | `feat(learning): add interactive learning banners, CLI comparator, glossary, notes, and quiz components` |
| [`f33d09e`](https://github.com/Dimas-oktavian17/oktanetflow/commit/f33d09e8ab5c86e0a6776c5622c6a1f6ab0a692b) | 2026-12-02 06:13 | `main` | - | Commit | Dimas-oktavian17 | `feat(learning): add progress tracking, CLI matrix, glossary, quiz data, and beginner space composables` |
| [`5b834ef`](https://github.com/Dimas-oktavian17/oktanetflow/commit/5b834ef014dad70c7fa46d0f21e95d6abff2a58a) | 2026-12-02 06:13 | `main` | - | Commit | Dimas-oktavian17 | `test(videos): add unit tests for YouTube URL parsing and embed helpers` |
| [`2ddf2ad`](https://github.com/Dimas-oktavian17/oktanetflow/commit/2ddf2ad18bdfd611e8eaf49b7fb92acff78409e7) | 2026-12-02 06:13 | `main` | - | Commit | Dimas-oktavian17 | `feat(videos): add curated video catalog, URL parser, and VideoCard/VideoGrid UI` |
| [`1965e81`](https://github.com/Dimas-oktavian17/oktanetflow/commit/1965e813e0b1ec763ae363c7089c4bd0b5b8aab1) | 2026-12-02 06:12 | `main` | - | Commit | Dimas-oktavian17 | `test(study-studio): add unit tests for lo-fi queue and TTS extraction` |
| [`d2b3402`](https://github.com/Dimas-oktavian17/oktanetflow/commit/d2b3402a8cf3d80710f204a5c66e7704e1d459d4) | 2026-12-02 06:12 | `main` | - | Commit | Dimas-oktavian17 | `feat(study-studio): add article TTS reader, studio launcher, and mini dock` |
| [`b1eeb4c`](https://github.com/Dimas-oktavian17/oktanetflow/commit/b1eeb4c8979eb9a97c1339285fa4dbd17e7f249c) | 2026-12-02 06:12 | `main` | - | Commit | Dimas-oktavian17 | `feat(study-studio): add lo-fi Web Audio synth engine, queue, and player panel` |
| [`fb421ea`](https://github.com/Dimas-oktavian17/oktanetflow/commit/fb421eabb3eeb7497d5a50c6c1a9802d0f57400b) | 2026-12-02 06:12 | `main` | - | Commit | Dimas-oktavian17 | `test(home-fx): add unit tests for topology graph builder` |
| [`78f670b`](https://github.com/Dimas-oktavian17/oktanetflow/commit/78f670b5639617b73ce6ac56210d0ef137c3868b) | 2026-12-02 06:12 | `main` | - | Commit | Dimas-oktavian17 | `feat(home-fx): add animated hero network topology canvas and CLI ticker` |
| [`e5559c8`](https://github.com/Dimas-oktavian17/oktanetflow/commit/e5559c8d9e1df03d3f07992325b0e6c561b0dfa9) | 2026-12-02 06:12 | `main` | - | Commit | Dimas-oktavian17 | `test(appearance): add unit tests for appearance preference storage` |
| [`4c4fdc1`](https://github.com/Dimas-oktavian17/oktanetflow/commit/4c4fdc1b37f665aad304a75d329631a1ee36404d) | 2026-12-02 06:12 | `main` | - | Commit | Dimas-oktavian17 | `feat(appearance): add multi-theme presets, typography controls, and panel` |
| [`f73b427`](https://github.com/Dimas-oktavian17/oktanetflow/commit/f73b4270f1e9295223f3521f107da0073f350103) | 2026-12-02 06:11 | `main` | - | Commit | Dimas-oktavian17 | `chore(test): configure Vitest timeout and worker pool limits` |
| [`657f1e0`](https://github.com/Dimas-oktavian17/oktanetflow/commit/657f1e0b441b677295b62153ff2b2259b20b2463) | 2026-12-02 06:11 | `main` | - | Commit | Dimas-oktavian17 | `docs(specs): add sprint specifications for SPEC-04 through SPEC-08` |
| [`fff1bca`](https://github.com/Dimas-oktavian17/oktanetflow/commit/fff1bcaf450be3a8bb99c11ed4f88bdac44368bc) | 2026-12-02 03:38 | `main` | - | Commit | oktaa | `fix: script pull backup optimazation` |

### 2026-12-02 · feature/languages → development → main (PR #93, PR #94 — SPEC-01–03)

- **Context & Rationale**: Resolved the legacy broken i18n setup (previously an empty `/en/` directory and mixed-language prose) by relocating 25 binary/image assets into `docs/public/` and enforcing strict 1:1 parity between root `/` (`id-ID`) and `/en/` (`en-US`) via automated Vitest checks.
- **Added (`SPEC-01`–`SPEC-03`)**: Vitest setup, `spec-01`–`spec-03` documents, `Badge`/`Card`/`Input` primitives, modular `<VlsmCalc />` suite (`features/vlsm/`), bilingual interactive tour guide (`features/tour/`), 67 standardized Indonesian docs, 67 mirrored English docs, and `i18nParity.spec.ts`.
- **Integration Flow**: `feature/languages` merged into `development` via **PR #93**, synced with `main` (`19b583a`), and promoted to `main` via **PR #94**.

| Commit | Date & Time (WIB) | Origin Branch | PR Chain | Type | Author | Commit Message |
|---|---|---|---|---|---|---|
| [`5a37ed1`](https://github.com/Dimas-oktavian17/oktanetflow/commit/5a37ed1ccd200a39f64b5536b6fceb10d35a4e7c) | 2026-12-02 02:06 | `main` | #94 | Merge | oktaa | `Merge pull request #94 from oktaaa17/development` |
| [`19b583a`](https://github.com/Dimas-oktavian17/oktanetflow/commit/19b583ae8f70b5c0f3fe0e5c2e4487be1bbed3ac) | 2026-12-02 02:05 | `development` | #94 | Merge | oktaa | `Merge branch 'main' into development` |
| [`5592245`](https://github.com/Dimas-oktavian17/oktanetflow/commit/5592245b65821b2059dcc07904351499d4ec7a28) | 2026-12-02 01:59 | `development` | #94 | Merge | oktaa | `Merge pull request #93 from oktaaa17/feature/languages` |
| [`cd898f7`](https://github.com/Dimas-oktavian17/oktanetflow/commit/cd898f7f158a0bd4b2f817c0fe765bec99d5d661) | 2026-12-02 01:48 | `feature/languages` | #93 → #94 | Commit | Dimas-oktavian17 | `feat(i18n): configure bilingual root/en VitePress locales, navigation, and search` |
| [`ddb3f0a`](https://github.com/Dimas-oktavian17/oktanetflow/commit/ddb3f0a9771fa538ded7f3afd21547d8b4387b56) | 2026-12-02 01:48 | `feature/languages` | #93 → #94 | Commit | Dimas-oktavian17 | `test(i18n): add bilingual parity, link, and asset resolution tests` |
| [`e047f81`](https://github.com/Dimas-oktavian17/oktanetflow/commit/e047f81d26e6e8e7f015fabb625ebcf435ff0268) | 2026-12-02 01:48 | `feature/languages` | #93 → #94 | Commit | Dimas-oktavian17 | `docs(en): add English ecosystem and infrastructure lab documentation` |
| [`d825d96`](https://github.com/Dimas-oktavian17/oktanetflow/commit/d825d96be3dfb21b175f955d6fd8cad619b354a6) | 2026-12-02 01:48 | `feature/languages` | #93 → #94 | Commit | Dimas-oktavian17 | `docs(en): add English home, about, tools, and networking theory guides` |
| [`3975942`](https://github.com/Dimas-oktavian17/oktanetflow/commit/397594291f48ceec632e71c8d5a689fa150ffb61) | 2026-12-02 01:47 | `feature/languages` | #93 → #94 | Commit | Dimas-oktavian17 | `docs(id): standardize Indonesian ecosystem and infra docs with public asset paths` |
| [`c7ee2a1`](https://github.com/Dimas-oktavian17/oktanetflow/commit/c7ee2a18716defac27766777d182694723c04b2b) | 2026-12-02 01:47 | `feature/languages` | #93 → #94 | Commit | Dimas-oktavian17 | `docs(id): standardize Indonesian home, about, tools, and theory guides` |
| [`c390099`](https://github.com/Dimas-oktavian17/oktanetflow/commit/c390099c9991deb7b9f9d013017c93fdd7711cd9) | 2026-12-02 01:47 | `feature/languages` | #93 → #94 | Commit | Dimas-oktavian17 | `refactor(assets): move static lab binaries, scripts, and images into docs/public` |
| [`41b8b4d`](https://github.com/Dimas-oktavian17/oktanetflow/commit/41b8b4dab7dc1c8de2c9e4aaf0354e9382a60f5c) | 2026-12-02 01:47 | `feature/languages` | #93 → #94 | Commit | Dimas-oktavian17 | `feat(theme): register VlsmCalc and mount interactive Tour slots in layout` |
| [`d6dab80`](https://github.com/Dimas-oktavian17/oktanetflow/commit/d6dab80a2c0be17c1f97828b5995e727c45d3fff) | 2026-12-02 01:47 | `feature/languages` | #93 → #94 | Commit | Dimas-oktavian17 | `test(tour): add unit tests for spotlight geometry, planner, and storage` |
| [`ae8b540`](https://github.com/Dimas-oktavian17/oktanetflow/commit/ae8b540d60d36ec2335bb2424abf58d3fbdb0413) | 2026-12-02 01:47 | `feature/languages` | #93 → #94 | Commit | Dimas-oktavian17 | `feat(tour): add TourLauncher, TourOverlay, and TourPopover UI components` |
| [`dcb0375`](https://github.com/Dimas-oktavian17/oktanetflow/commit/dcb03759260d32dfb9c48dcf954fc2069354a7ec) | 2026-12-02 01:46 | `feature/languages` | #93 → #94 | Commit | Dimas-oktavian17 | `feat(tour): add tour engine utilities, track definitions, and composables` |
| [`9bf8ad2`](https://github.com/Dimas-oktavian17/oktanetflow/commit/9bf8ad29518a38e17f7e2c5262820a55db001a96) | 2026-12-02 01:46 | `feature/languages` | #93 → #94 | Commit | Dimas-oktavian17 | `test(vlsm): add unit tests for IP math, VLSM allocator, and exporters` |
| [`ad43072`](https://github.com/Dimas-oktavian17/oktanetflow/commit/ad43072415a8c8e51c1a9583afe3f8ec01ff3831) | 2026-12-02 01:46 | `feature/languages` | #93 → #94 | Commit | Dimas-oktavian17 | `feat(vlsm): build modular VLSM calculator UI components` |
| [`b21a04b`](https://github.com/Dimas-oktavian17/oktanetflow/commit/b21a04bf832a1e40e7a3aef7abb389269be719a5) | 2026-12-02 01:46 | `feature/languages` | #93 → #94 | Commit | Dimas-oktavian17 | `feat(vlsm): add VLSM math, allocator, exporter utilities, and composables` |
| [`602305c`](https://github.com/Dimas-oktavian17/oktanetflow/commit/602305cf7cdb7681210ec5cc445a900879834ca1) | 2026-12-02 01:46 | `feature/languages` | #93 → #94 | Commit | Dimas-oktavian17 | `feat(ui): add badge, card, and input UI primitives with VitePress theme styling` |
| [`35ca1ac`](https://github.com/Dimas-oktavian17/oktanetflow/commit/35ca1ac40edd3856b23e82f098fecf90f8bf59f8) | 2026-12-02 01:46 | `feature/languages` | #93 → #94 | Commit | Dimas-oktavian17 | `docs(specs): add sprint specifications for i18n, VLSM calculator, and tour guide` |
| [`336cb2f`](https://github.com/Dimas-oktavian17/oktanetflow/commit/336cb2f6b842f3e884c587349401d95e95b5e289) | 2026-12-02 01:46 | `feature/languages` | #93 → #94 | Commit | Dimas-oktavian17 | `chore(test): add Vitest dependency and test configuration` |

### 2026-12-01 · feature/infra/linux/labs/bash → development → main (PR #91, PR #92)

- **Added**: Three Proxmox VE TUI automation scripts (`pve-restore-tui.sh`, `pve-backup-tui.sh`, `pve-qpa-inspector.sh`), **Labs 03–05** documentation, sidebar registration, and site favicon head link (`fa78bd8`).
- **Integration Flow**: `feature/infra/linux/labs/bash` → `development` (**PR #91**) → `main` (**PR #92**).

| Commit | Date & Time (WIB) | Origin Branch | PR Chain | Type | Author | Commit Message |
|---|---|---|---|---|---|---|
| [`24e21fc`](https://github.com/Dimas-oktavian17/oktanetflow/commit/24e21fc0adbcdeaa78b2a590ecda41e94e6dede1) | 2026-12-01 23:11 | `main` | #92 | Merge | oktaa | `Merge pull request #92 from oktaaa17/development` |
| [`4a0c88f`](https://github.com/Dimas-oktavian17/oktanetflow/commit/4a0c88f0a0733f6aab48922f7c35a9cb2330e455) | 2026-12-01 23:08 | `development` | #92 | Merge | oktaa | `Merge pull request #91 from oktaaa17/feature/infra/linux/labs/bash` |
| [`fa78bd8`](https://github.com/Dimas-oktavian17/oktanetflow/commit/fa78bd80d2e7bad585ba5b3646e2c4297daf91ec) | 2026-12-01 23:04 | `feature/infra/linux/labs/bash` | #91 → #92 | Commit | Dimas-oktavian17 | `chore(config): add site favicon link in VitePress head` |
| [`d7020dc`](https://github.com/Dimas-oktavian17/oktanetflow/commit/d7020dc02b8ac83043ad5bbf4680c31c28b0c50f) | 2026-12-01 23:04 | `feature/infra/linux/labs/bash` | #91 → #92 | Commit | Dimas-oktavian17 | `chore(nav): register Labs 03-05 in Proxmox Bash sidebar` |
| [`f3c02d2`](https://github.com/Dimas-oktavian17/oktanetflow/commit/f3c02d2da3048e6041ffca8ab5a855bdd16a032f) | 2026-12-01 23:04 | `feature/infra/linux/labs/bash` | #91 → #92 | Commit | Dimas-oktavian17 | `docs(infra): add Proxmox Bash Labs 03-05 restore, backup, and QGA guides` |
| [`9b2ffc3`](https://github.com/Dimas-oktavian17/oktanetflow/commit/9b2ffc345ad125ae1880023fac61e280346613b7) | 2026-12-01 23:03 | `feature/infra/linux/labs/bash` | #91 → #92 | Commit | Dimas-oktavian17 | `feat(infra): add Proxmox VE VM and QGA inspector bash script` |
| [`923d98a`](https://github.com/Dimas-oktavian17/oktanetflow/commit/923d98a3f353af7dd887ce823da6020dea9feb1e) | 2026-12-01 23:03 | `feature/infra/linux/labs/bash` | #91 → #92 | Commit | Dimas-oktavian17 | `feat(infra): add Proxmox VE sequential backup TUI bash script` |
| [`7c893bb`](https://github.com/Dimas-oktavian17/oktanetflow/commit/7c893bbf4bcedd48f7383b2b760e5db0b4f8ba90) | 2026-12-01 23:03 | `feature/infra/linux/labs/bash` | #91 → #92 | Commit | Dimas-oktavian17 | `feat(infra): add Proxmox VE batch restore TUI bash script` |

## Phase 5: SSH CLI Utility (sshm) & OS-Specific .deb/.rhel v2 Hardware Scanners (November 2026)

### 2026-11-26 · main & feature/tools/sshm (PR #90)

- **Context & Rationale**: Split hardware scanning into Debian/Ubuntu (`hw-scanner-deb-v2.sh`) and RHEL-family (`hw-scanner-rhel-v2.sh`) v2 scripts for accurate OS-level package, RAID, and GPU detection.
- **Added**: [`sshm`](/en/tools/sshm) Windows CLI/TUI SSH client guide on `feature/tools/sshm` (**PR #90**), plus `.deb` and `.rhel` v2 hardware scanners and GPU detection fixes (`9e8478a`) on `main`.

| Commit | Date & Time (WIB) | Origin Branch | PR Chain | Type | Author | Commit Message |
|---|---|---|---|---|---|---|
| [`aaeced3`](https://github.com/Dimas-oktavian17/oktanetflow/commit/aaeced319d239b965deec006dcd04d1673767ac5) | 2026-11-26 15:56 | `main` | #90 | Merge | oktaa | `Merge pull request #90 from oktaaa17/feature/tools/sshm` |
| [`9e8478a`](https://github.com/Dimas-oktavian17/oktanetflow/commit/9e8478a378c96b3f64b73ad9b9cbf38ae42e38d1) | 2026-11-26 15:34 | `main` | - | Commit | oktaa | `fix: fixing the gpu scanners` |
| [`2f8813c`](https://github.com/Dimas-oktavian17/oktanetflow/commit/2f8813c517c1a6a42d1ba62e32799b63566a43c5) | 2026-11-26 15:21 | `feature/tools/sshm` | #90 | Commit | dimas | `docs(tools): add sshm agile Windows CLI/TUI SSH client guide & register nav/sidebar` |
| [`0d508a8`](https://github.com/Dimas-oktavian17/oktanetflow/commit/0d508a8ca9cd96f04cb892ae88b8579cc4e1dfc4) | 2026-11-26 15:11 | `main` | - | Commit | Dimas-oktavian17 | `chore: add .deb .rhels scannings` |
| [`1f7fd39`](https://github.com/Dimas-oktavian17/oktanetflow/commit/1f7fd39445b8604d2714a15f81c874f675a80e70) | 2026-11-26 15:07 | `main` | - | Commit | oktaa | `feat: rhel os based scan system` |
| [`b9b95ea`](https://github.com/Dimas-oktavian17/oktanetflow/commit/b9b95ea20f18195ef7192679e2b4921bfaafb72f) | 2026-11-26 15:05 | `main` | - | Commit | oktaa | `feat: specs scanners on os .deb` |

### 2026-11-25 · main — pve-hw-scanner.sh Refactor & perccli Disk Bypass

- **Refactored & Fixed**: Expanded scan detail reporting in `pve-hw-scanner.sh` (`a97c921`) and added physical disk inspection bypass behind RAID controllers via `perccli` (`bffabe0`, followed by `6bdcaca`).

| Commit | Date & Time (WIB) | Origin Branch | PR Chain | Type | Author | Commit Message |
|---|---|---|---|---|---|---|
| [`6bdcaca`](https://github.com/Dimas-oktavian17/oktanetflow/commit/6bdcaca7c409acc971fce3383ead561e59198d8b) | 2026-11-25 14:47 | `main` | - | Commit | oktaa | `fix: issue disk detection format` |
| [`bffabe0`](https://github.com/Dimas-oktavian17/oktanetflow/commit/bffabe01faa2e82b9bef01ca1dea4fd949a5177f) | 2026-11-25 14:45 | `main` | - | Commit | oktaa | `fix: disk read information bypass via perccli` |
| [`a97c921`](https://github.com/Dimas-oktavian17/oktanetflow/commit/a97c921f35314d6d027d3d3cd5949685fbb6ec1f) | 2026-11-25 09:49 | `main` | - | Commit | oktaa | `refactor: improve scan details` |

## Phase 4: Lab Naming Standardization, Proxmox Bash Suite & VM Automation (August – October 2026)

### 2026-10-30 · development → main (PR #89 — Lab Standardization & Strict Dead Links)

- **Context & Rationale**: Prior to `PR #89`, several ecosystem/infrastructure labs used mixed ID/EN slugs without sequential `lab-NN-` numbering, and multiple sections lacked `index.md` landing pages. Enabling `ignoreDeadLinks: false` prevents broken internal routes from shipping.
- **Changed & Added**: Standardized 19 ecosystem and VM/server lab filenames to `lab-NN-{slug}.md`, added `index.md` overviews (`about`, `infra`, `ubuntu`, `tools`), fixed Layer 2 cross-references, and updated `config.mts` sidebar routes.

| Commit | Date & Time (WIB) | Origin Branch | PR Chain | Type | Author | Commit Message |
|---|---|---|---|---|---|---|
| [`272769c`](https://github.com/Dimas-oktavian17/oktanetflow/commit/272769c0c75dbfd489dfe1642f5696bdaf34bd09) | 2026-10-30 17:22 | `main` | #89 | Merge | oktaa | `Merge pull request #89 from oktaaa17/development` |
| [`83136da`](https://github.com/Dimas-oktavian17/oktanetflow/commit/83136da223246a2704c6c78e759e593a8255676e) | 2026-10-30 17:19 | `development` | #89 | Commit | Dimas-oktavian17 | `chore(nav): update sidebar routes, register new indices, and enable strict dead link check` |
| [`2794435`](https://github.com/Dimas-oktavian17/oktanetflow/commit/2794435dae92b199e4b2808a971b70e7f9e95f51) | 2026-10-30 17:17 | `development` | #89 | Commit | Dimas-oktavian17 | `docs(guide): update layer-2 lab cross-references and fix lab template link placeholder` |
| [`0a73a92`](https://github.com/Dimas-oktavian17/oktanetflow/commit/0a73a92878675808662677e3bc09e2849ba2ffaa) | 2026-10-30 17:17 | `development` | #89 | Commit | Dimas-oktavian17 | `docs(overview): add landing and index pages for about, infra, ubuntu, and tools` |
| [`54513dd`](https://github.com/Dimas-oktavian17/oktanetflow/commit/54513dd2a673eb53519cbb24856e44b586b6b40c) | 2026-10-30 17:17 | `development` | #89 | Commit | Dimas-oktavian17 | `refactor(infra): standardize VM and server lab filenames with sequential numbering` |
| [`d07565f`](https://github.com/Dimas-oktavian17/oktanetflow/commit/d07565f4e4527fc199ba12603a67ee94c96638ee) | 2026-10-30 17:17 | `development` | #89 | Commit | Dimas-oktavian17 | `refactor(ecosystem): standardize lab filenames with sequential numbering and English slugs` |

### 2026-10-25 to 2026-10-27 · feature/infra/linux/labs/bash → development → main (PR #85–#88)

- **Added**: Bash web latency profiler lab (`web-latency-profiler.sh`, **PR #85/#86**), **Proxmox Bash** category overview, Lab 01 Proxmox hardware scanner (`pve-hw-scanner.sh`), and Lab 02 Proxmox pull backup lab (`pve-pull-backup.sh`, **PR #87/#88**).

| Commit | Date & Time (WIB) | Origin Branch | PR Chain | Type | Author | Commit Message |
|---|---|---|---|---|---|---|
| [`fbba9b6`](https://github.com/Dimas-oktavian17/oktanetflow/commit/fbba9b636305771f8083cc3a3595532a12ec5fae) | 2026-10-27 10:48 | `main` | #88 | Merge | oktaa | `Merge pull request #88 from oktaaa17/development` |
| [`8d6a2a2`](https://github.com/Dimas-oktavian17/oktanetflow/commit/8d6a2a24778499b80ae04c15c961a3c017e9ed4b) | 2026-10-27 10:47 | `development` | #88 | Merge | oktaa | `Merge pull request #87 from oktaaa17/feature/infra/linux/labs/bash` |
| [`6ea33e9`](https://github.com/Dimas-oktavian17/oktanetflow/commit/6ea33e909edf6f74253393e3ee64cb9dcf28832a) | 2026-10-27 10:44 | `feature/infra/linux/labs/bash` | #87 → #88 | Commit | Dimas-oktavian17 | `chore(nav): register Lab 02 Proxmox pull backup in sidebar` |
| [`6dd0e06`](https://github.com/Dimas-oktavian17/oktanetflow/commit/6dd0e066bcff4b331a06828e76139b06dc427d52) | 2026-10-27 10:44 | `feature/infra/linux/labs/bash` | #87 → #88 | Commit | Dimas-oktavian17 | `docs(infra): add Proxmox pull backup lab and refine hardware scanning guide` |
| [`e42bd70`](https://github.com/Dimas-oktavian17/oktanetflow/commit/e42bd708680061f4b10150cf3b7d01a4602b7a04) | 2026-10-27 10:43 | `feature/infra/linux/labs/bash` | #87 → #88 | Commit | Dimas-oktavian17 | `feat(infra): add Proxmox pull backup script and enhance hardware scanner` |
| [`b93be44`](https://github.com/Dimas-oktavian17/oktanetflow/commit/b93be4483200072c4c62690c1c84cce8a9ed78d8) | 2026-10-27 10:03 | `feature/infra/linux/labs/bash` | #87 → #88 | Commit | Dimas-oktavian17 | `chore(nav): register Proxmox Bash sub-menu and lab in sidebar` |
| [`2c22085`](https://github.com/Dimas-oktavian17/oktanetflow/commit/2c220855878e97f6fbdcbe0cd3f9d871d0acb383) | 2026-10-27 10:03 | `feature/infra/linux/labs/bash` | #87 → #88 | Commit | Dimas-oktavian17 | `docs(infra): add Proxmox Bash overview and hardware scanning lab` |
| [`4f3376c`](https://github.com/Dimas-oktavian17/oktanetflow/commit/4f3376c5a41be40be4dd4acb6c95ddde292db7a5) | 2026-10-27 10:02 | `feature/infra/linux/labs/bash` | #87 → #88 | Commit | Dimas-oktavian17 | `feat(infra): add Proxmox VE hardware scanner bash script` |
| [`555df50`](https://github.com/Dimas-oktavian17/oktanetflow/commit/555df5004b899ed6d98d6a756391ff32b536d947) | 2026-10-26 16:33 | `main` | #86 | Merge | oktaa | `Merge pull request #86 from oktaaa17/development` |
| [`3882762`](https://github.com/Dimas-oktavian17/oktanetflow/commit/388276297dbb7cc6e7dfd3abb62587d50d6382dd) | 2026-10-26 16:28 | `development` | #86 | Merge | oktaa | `Merge pull request #85 from oktaaa17/feature/infra/linux/labs/bash` |
| [`a2781be`](https://github.com/Dimas-oktavian17/oktanetflow/commit/a2781be9f8fedeb6dd70204a04cfba8b42821dad) | 2026-10-25 01:47 | `feature/infra/linux/labs/bash` | #85 → #86 | Commit | Dimas-oktavian17 | `feat(content): add bash scripting web latency profiler lab and script` |

### 2026-09-14 to 2026-10-12 · feature/infra/vm/labs/* → development → main (PR #77–#83)

- **Added**: Proxmox backup monitoring scripts & lab (`backup-test-connection.sh`, `backup-list-cron-demo.sh`), Proxmox API Docs references & `6.4-13` compatibility notes (`feature/infra/vm/labs/proxmox-automation`, **PR #77–#79, #82–#83**), plus AlmaLinux Proxmox network setup guide (`feature/infra/vm/labs/proxmox/almalinux`, **PR #80–#81**).

| Commit | Date & Time (WIB) | Origin Branch | PR Chain | Type | Author | Commit Message |
|---|---|---|---|---|---|---|
| [`e6bac8a`](https://github.com/Dimas-oktavian17/oktanetflow/commit/e6bac8a1b84e1f1dda29c4b5b791aec0f3c0d1cd) | 2026-10-12 14:07 | `main` | #83 | Merge | oktaa | `Merge pull request #83 from oktaaa17/development` |
| [`93e9588`](https://github.com/Dimas-oktavian17/oktanetflow/commit/93e9588828ed7476d97a383c2fce20612436c87e) | 2026-10-12 14:06 | `development` | #83 | Merge | oktaa | `Merge pull request #82 from oktaaa17/feature/infra/vm/labs/proxmox-automation` |
| [`9bba645`](https://github.com/Dimas-oktavian17/oktanetflow/commit/9bba6452742e3e41de82f6d147f3f3c203170fb9) | 2026-10-12 14:04 | `feature/infra/vm/labs/proxmox-automation` | #82 → #83 | Commit | Dimas-oktavian17 | `chore(content): add information about proxmox versions 6.4-13` |
| [`72a14bf`](https://github.com/Dimas-oktavian17/oktanetflow/commit/72a14bf562481f4169c8dfe256abf205d76d108e) | 2026-09-30 11:23 | `main` | #81 | Merge | oktaa | `Merge pull request #81 from oktaaa17/development` |
| [`02cc880`](https://github.com/Dimas-oktavian17/oktanetflow/commit/02cc8804a01e9f2d51e62b4da45fb33b9429d987) | 2026-09-30 11:22 | `development` | #81 | Merge | oktaa | `Merge pull request #80 from oktaaa17/feature/infra/vm/labs/proxmox/almalinux` |
| [`e3c84eb`](https://github.com/Dimas-oktavian17/oktanetflow/commit/e3c84eb1c2457d64ece887f3b6b0e9b8acb10197) | 2026-09-30 11:19 | `feature/infra/vm/labs/proxmox/almalinux` | #80 → #81 | Commit | Dimas-oktavian17 | `feat(content): add labs docs for almalinux network setup` |
| [`b9e2c64`](https://github.com/Dimas-oktavian17/oktanetflow/commit/b9e2c64a3f6ad57974874f647481403893e706c9) | 2026-09-14 19:04 | `main` | #79 | Merge | oktaa | `Merge pull request #79 from oktaaa17/development` |
| [`2e516e0`](https://github.com/Dimas-oktavian17/oktanetflow/commit/2e516e0d60fc8b05bf99a967bb96b64198b4575b) | 2026-09-14 19:03 | `development` | #79 | Merge | oktaa | `Merge pull request #78 from oktaaa17/feature/infra/vm/labs/proxmox-automation` |
| [`7ef314a`](https://github.com/Dimas-oktavian17/oktanetflow/commit/7ef314a1644ac7a73382f22981dbb36787e825ad) | 2026-09-14 19:01 | `feature/infra/vm/labs/proxmox-automation` | #78 → #79 | Commit | Dimas-oktavian17 | `chore(content): add source proxmox-api-docs` |
| [`1dbbe08`](https://github.com/Dimas-oktavian17/oktanetflow/commit/1dbbe086cd3a4fd596c27d3085cc8e240681ed8f) | 2026-09-14 17:54 | `development` | #79 | Merge | oktaa | `Merge pull request #77 from oktaaa17/feature/infra/vm/labs/proxmox-automation` |
| [`b339474`](https://github.com/Dimas-oktavian17/oktanetflow/commit/b339474e88977ba52c07721ac33080ba47f7823b) | 2026-09-14 17:50 | `feature/infra/vm/labs/proxmox-automation` | #77 → #79 | Commit | Dimas-oktavian17 | `feat(content): Add Proxmox backup monitoring scripts and docs` |

### 2026-08-25 to 2026-08-27 · feature/labs/cisco/routers & feature/infra/linux/labs/bash (PR #72–#76)

- **Added**: Cisco Lab 04 Dynamic-Static Routing Basic with topology image and `.pkt`/`.zip` assets (**PR #72/#73**), plus Lab 01 quick VM creation in Proxmox via Bash (`vm-init.sh`, `injection.sh`, `vm-init.zip`, **PR #75/#76**).

| Commit | Date & Time (WIB) | Origin Branch | PR Chain | Type | Author | Commit Message |
|---|---|---|---|---|---|---|
| [`38abe89`](https://github.com/Dimas-oktavian17/oktanetflow/commit/38abe895407141bf4a53f3ba23d314d977287f7f) | 2026-08-27 06:47 | `main` | #76 | Merge | oktaa | `Merge pull request #76 from oktaaa17/development` |
| [`ce54adb`](https://github.com/Dimas-oktavian17/oktanetflow/commit/ce54adbe6a9bb48841b03af42d341a30bcdc6bc4) | 2026-08-27 06:43 | `development` | #76 | Merge | oktaa | `Merge pull request #75 from oktaaa17/feature/infra/linux/labs/bash` |
| [`2ded421`](https://github.com/Dimas-oktavian17/oktanetflow/commit/2ded421032db7e5bdea724cb23a92f6c6143981a) | 2026-08-27 06:36 | `feature/infra/linux/labs/bash` | #75 → #76 | Commit | Dimas-oktavian17 | `feat(content): Add Proxmox VM creation lab with bash scripts` |
| [`cb06e05`](https://github.com/Dimas-oktavian17/oktanetflow/commit/cb06e053a785aa194e74475b40308194c0370de3) | 2026-08-25 08:25 | `main` | #73 | Merge | oktaa | `Merge pull request #73 from oktaaa17/development` |
| [`b6f5511`](https://github.com/Dimas-oktavian17/oktanetflow/commit/b6f5511b3adbe025d4480362429c2fd3f9da5b57) | 2026-08-25 08:24 | `development` | #73 | Merge | oktaa | `Merge pull request #72 from oktaaa17/feature/labs/cisco/routers` |
| [`162c685`](https://github.com/Dimas-oktavian17/oktanetflow/commit/162c68586a352794524da2e37493b42a3b8d946a) | 2026-08-25 07:26 | `feature/labs/cisco/routers` | #72 → #73 | Commit | Dimas-oktavian17 | `feat(content): add dynamic-static content` |
| [`41b3190`](https://github.com/Dimas-oktavian17/oktanetflow/commit/41b3190926811dc534284ba3c5fd73cd923955ed) | 2026-08-25 07:25 | `feature/labs/cisco/routers` | #72 → #73 | Commit | Dimas-oktavian17 | `chore(add): Dynamic-Static Routing Basic to router labs` |

## Phase 3: Server, Ubuntu, Software & Multi-Vendor Routing Expansion (April – August 2026)

### 2026-07-28 to 2026-08-10 · feature/dynamic-routing, development, staging → main (PR #68–#71 & main)

- **Added & Refined**: Cisco and MikroTik Dynamic Routing Basic labs, expanded SPSS & AMOS setup steps, `.zed` `.gitignore` exclusion (**PR #68**), Lab 03 Dynamic Routing Intermediate (multi-area OSPF) & `.pkt` asset reorganization (`feature/dynamic-routing`, **PR #69–#71**), and `config.mts` menu readability refactor (`b0d72ee`).

| Commit | Date & Time (WIB) | Origin Branch | PR Chain | Type | Author | Commit Message |
|---|---|---|---|---|---|---|
| [`b0d72ee`](https://github.com/Dimas-oktavian17/oktanetflow/commit/b0d72ee6896e2238e621acf2daa4a5f35d57b60d) | 2026-08-10 02:02 | `main` | - | Commit | oktaa | `Refactor menu items for better readability` |
| [`39f4dbf`](https://github.com/Dimas-oktavian17/oktanetflow/commit/39f4dbf8f4a3daeb726bb99d751eac2948be990d) | 2026-08-10 02:00 | `development` | #73 | Merge | Dimas-oktavian17 | `Merge branch 'main' into development` |
| [`bfc8e30`](https://github.com/Dimas-oktavian17/oktanetflow/commit/bfc8e30fbf190e6781a354540467b09731ff8801) | 2026-08-10 01:51 | `main` | #71 | Merge | oktaa | `Merge pull request #71 from oktaaa17/staging` |
| [`82e908e`](https://github.com/Dimas-oktavian17/oktanetflow/commit/82e908ef400bfce6b1d9ff0f64c3c5c7348f7a6c) | 2026-08-10 01:45 | `staging` | #71 | Merge | oktaa | `Merge branch 'main' into staging` |
| [`79ed43a`](https://github.com/Dimas-oktavian17/oktanetflow/commit/79ed43ae5ee8896d3e427704fc367af17e830fbe) | 2026-08-10 01:42 | `staging` | #71 | Merge | oktaa | `Merge pull request #70 from oktaaa17/development` |
| [`2c1f292`](https://github.com/Dimas-oktavian17/oktanetflow/commit/2c1f2926792f0a7adfd076818aa8a0a7abc1c06c) | 2026-08-09 22:20 | `development` | #70 → #71 | Merge | testdada | `Merge pull request #69 from testing-abc17777/feature/dynamic-routing` |
| [`0c634c6`](https://github.com/Dimas-oktavian17/oktanetflow/commit/0c634c632cb83a74b475bcf64bfb5e7ea0aa2c8f) | 2026-08-09 22:17 | `feature/dynamic-routing` | #69 → #71 | Merge | Dimas-oktavian17 | `Merge remote-tracking branch 'origin/feature/dynamic-routing'` |
| [`5de4a79`](https://github.com/Dimas-oktavian17/oktanetflow/commit/5de4a79e88a22ad9242da5aea85ff5add71ec312) | 2026-08-09 22:12 | `feature/dynamic-routing` | #69 → #71 | Commit | Dimas-oktavian17 | `chore(path): recreate new path for .pkt files at assets/` |
| [`dfbc197`](https://github.com/Dimas-oktavian17/oktanetflow/commit/dfbc197a9c41a97f730ee914e80b5524c58af457) | 2026-08-09 22:12 | `feature/dynamic-routing` | #71 | Commit | Dimas-oktavian17 | `chore(path): recreate new path for .pkt files at assets/` |
| [`63aacb2`](https://github.com/Dimas-oktavian17/oktanetflow/commit/63aacb2e6ce3ed37a6ea0947b6b772997118d38f) | 2026-08-09 22:11 | `feature/dynamic-routing` | #69 → #71 | Commit | Dimas-oktavian17 | `feat(content): add lab-dynamic-routing-intermediate` |
| [`34e4c7b`](https://github.com/Dimas-oktavian17/oktanetflow/commit/34e4c7baf48c5f5db1baa4f08f8e0e50b07cacb2) | 2026-07-28 22:34 | `main` | #68 | Merge | testdada | `Merge pull request #68 from testing-abc17777/development` |
| [`ef9938d`](https://github.com/Dimas-oktavian17/oktanetflow/commit/ef9938de1fd5c6bf7fe27431ceea58896d77e1b1) | 2026-07-28 22:32 | `development` | #68 | Commit | Dimas-oktavian17 | `chore(add): Add Lab 02 Dynamic Routing Basic to ecosystem sidebars` |
| [`a46b265`](https://github.com/Dimas-oktavian17/oktanetflow/commit/a46b26544bd709589954a196dd7f77572adb4ef5) | 2026-07-28 22:31 | `development` | #68 | Commit | Dimas-oktavian17 | `feat(content): add content software SPSS & AMOS Installation` |
| [`eab8a55`](https://github.com/Dimas-oktavian17/oktanetflow/commit/eab8a558c7a2acdb61963738817b368eadf66d03) | 2026-07-28 22:30 | `development` | #68 | Commit | Dimas-oktavian17 | `feat(content): add dynamic route labs for cisco and mikrotik` |
| [`0723490`](https://github.com/Dimas-oktavian17/oktanetflow/commit/07234908d2e91a0dd966276efed7da9d86dac64e) | 2026-07-28 22:29 | `development` | #68 | Commit | Dimas-oktavian17 | `chore(add): add exception .zed config` |

### 2026-06-16 to 2026-06-30 · ubuntu, dell-r620-r630, spss-amos (PR #62–#67)

- **Governance Decision (`d7b0bcb`)**: Introduced `AGENTS.md` and `docs/templates/lab-template.md` to codify directory conventions, kebab-case filenames, `pnpm`-only rules, and `config.mts` synchronization for both contributors and AI agents.
- **Added**: Ubuntu Lab 02 (root password) & Lab 03 (network/nameserver configuration), Dell PowerEdge R620/R630 Lab 03 (SSD/SATA storage initialization), and the SPSS & AMOS installation category.

| Commit | Date & Time (WIB) | Origin Branch | PR Chain | Type | Author | Commit Message |
|---|---|---|---|---|---|---|
| [`7d0d58b`](https://github.com/Dimas-oktavian17/oktanetflow/commit/7d0d58bed5b2ce441f1fa506c59661fff2e5df60) | 2026-06-30 23:14 | `development` | #68 | Merge | Dimas Oktavian | `Merge pull request #67 from Dimas-oktavian17/feature/infra/software/labs/spss-amos-crack` |
| [`2a42ec6`](https://github.com/Dimas-oktavian17/oktanetflow/commit/2a42ec68cc7e95ebd7e70f648bcf820551adf41b) | 2026-06-30 23:02 | `feature/infra/software/labs/spss-amos-crack` | #67 → #68 | Commit | Dimas-oktavian17 | `chore(add): add route path navigation for SPSS & AMOS content` |
| [`751317b`](https://github.com/Dimas-oktavian17/oktanetflow/commit/751317bdf62ed96711eaad167d14c84cf2595dcb) | 2026-06-30 23:02 | `feature/infra/software/labs/spss-amos-crack` | #67 → #68 | Commit | Dimas-oktavian17 | `feat(content): add SPSS & AMOS lab category and lab-01 quick setup guide` |
| [`8b330c2`](https://github.com/Dimas-oktavian17/oktanetflow/commit/8b330c26a0e6b05e3841cfaf8c3eff6fedb079fc) | 2026-06-30 10:00 | `development` | #68 | Merge | Dimas Oktavian | `Merge pull request #66 from Dimas-oktavian17/feature/infra/linux/labs/ubuntu` |
| [`b2b7f68`](https://github.com/Dimas-oktavian17/oktanetflow/commit/b2b7f680e0f0f5a0ec368abc829a1c82835e5405) | 2026-06-30 09:48 | `feature/infra/linux/labs/ubuntu` | #66 → #68 | Commit | Dimas-oktavian17 | `chore(add): add sidebar navigation for lab-03 ubuntu network guide` |
| [`5664c4c`](https://github.com/Dimas-oktavian17/oktanetflow/commit/5664c4c3a76da874311427219032635abfc2c6c3) | 2026-06-30 09:48 | `feature/infra/linux/labs/ubuntu` | #66 → #68 | Commit | Dimas-oktavian17 | `feat: add lab-03 change network and nameserver guide` |
| [`560aa5f`](https://github.com/Dimas-oktavian17/oktanetflow/commit/560aa5f8c7d7677c693f7f34b06b7d92e55ebe23) | 2026-06-16 22:15 | `main` | #65 | Merge | Dimas Oktavian | `Merge pull request #65 from Dimas-oktavian17/staging` |
| [`fc7cc03`](https://github.com/Dimas-oktavian17/oktanetflow/commit/fc7cc03465a043537e9ff2f39ac051831b2821a5) | 2026-06-16 22:06 | `staging` | #65 | Merge | Dimas Oktavian | `Merge pull request #64 from Dimas-oktavian17/development` |
| [`1d50092`](https://github.com/Dimas-oktavian17/oktanetflow/commit/1d50092c8d52c68502818885ebcbd6a8598754f1) | 2026-06-16 20:18 | `development` | #64 → #65 | Merge | Dimas Oktavian | `Merge pull request #63 from Dimas-oktavian17/feature/infra/server/labs/server-dell-r620-r630` |
| [`20742e9`](https://github.com/Dimas-oktavian17/oktanetflow/commit/20742e99f0f2dff647dec28126c63e407b23cf70) | 2026-06-16 20:14 | `feature/infra/server/labs/server-dell-r620-r630` | #63 → #65 | Commit | Dimas-oktavian17 | `feat: add lab-03 initialize storage SSD/SATA for Dell R620/R630` |
| [`35b98ab`](https://github.com/Dimas-oktavian17/oktanetflow/commit/35b98ab6f5f2d354e282c4afa708bb5309cbfe27) | 2026-06-16 19:40 | `development` | #64 → #65 | Merge | Dimas Oktavian | `Merge pull request #62 from Dimas-oktavian17/feature/infra/linux/labs/ubuntu` |
| [`4496a0a`](https://github.com/Dimas-oktavian17/oktanetflow/commit/4496a0aa8aa3976fc5c1872125567576a8f3c6d9) | 2026-06-16 19:31 | `feature/infra/linux/labs/ubuntu` | #62 → #65 | Commit | Dimas-oktavian17 | `feat: add lab-02 change root password guide` |
| [`d7b0bcb`](https://github.com/Dimas-oktavian17/oktanetflow/commit/d7b0bcbaeea53bbb17d48c3fd912a5ca207dcad9) | 2026-06-16 19:31 | `feature/infra/linux/labs/ubuntu` | #62 → #65 | Commit | Dimas-oktavian17 | `docs: add AGENTS.md with project rules and conventions` |

### 2026-05-08 to 2026-05-13 · open-vpn, convert-partitions, ubuntu (PR #57–#61)

- **Added**: Disk partition conversion guide (**PR #57**), Ubuntu Desktop 24.04 tuning for legacy hardware (**PR #58**), and OpenVPN setup (**PR #59**), promoted through `development` (**PR #60**) and `staging` (**PR #61**).

| Commit | Date & Time (WIB) | Origin Branch | PR Chain | Type | Author | Commit Message |
|---|---|---|---|---|---|---|
| [`034ef0f`](https://github.com/Dimas-oktavian17/oktanetflow/commit/034ef0fc101e86b46c2742a73c1d928af8d90022) | 2026-05-13 14:18 | `main` | #61 | Merge | Dimas Oktavian | `Merge pull request #61 from Dimas-oktavian17/staging` |
| [`c1fb8c0`](https://github.com/Dimas-oktavian17/oktanetflow/commit/c1fb8c033d706f2894a5150dfb17dede194ecfbc) | 2026-05-13 14:16 | `staging` | #61 | Merge | Dimas Oktavian | `Merge pull request #60 from Dimas-oktavian17/development` |
| [`0849ee8`](https://github.com/Dimas-oktavian17/oktanetflow/commit/0849ee882e1f9d7c671c5acbd6f116248602e6ff) | 2026-05-13 14:13 | `development` | #60 → #61 | Merge | Dimas Oktavian | `Merge pull request #59 from Dimas-oktavian17/feature/infra/software/labs/open-vpn` |
| [`bd0d263`](https://github.com/Dimas-oktavian17/oktanetflow/commit/bd0d26316ce54eb2e883a0d77550d4233a6986ec) | 2026-05-13 14:10 | `feature/infra/software/labs/open-vpn` | #59 → #61 | Commit | Dimas-oktavian17 | `feat(content): add open-vpn setup` |
| [`6ccead6`](https://github.com/Dimas-oktavian17/oktanetflow/commit/6ccead6ab47b4e1a5bbb62fe0d0e7139faefe5d6) | 2026-05-13 14:10 | `feature/infra/software/labs/open-vpn` | #59 → #61 | Commit | Dimas-oktavian17 | `chore(add): add route path navigation for open-vpn content` |
| [`6236aeb`](https://github.com/Dimas-oktavian17/oktanetflow/commit/6236aebb7f409756246db0df0c12ab516a19a490) | 2026-05-08 05:35 | `development` | #60 → #61 | Merge | Dimas Oktavian | `Merge pull request #58 from Dimas-oktavian17/feature/infra/linux/labs/ubuntu` |
| [`32ff7ef`](https://github.com/Dimas-oktavian17/oktanetflow/commit/32ff7efc214501e0b6800b0dfa3f4824b308013b) | 2026-05-08 05:32 | `feature/infra/linux/labs/ubuntu` | #58 → #61 | Commit | Dimas-oktavian17 | `feat(content): add setup for oldest ubuntu desktop hardware` |
| [`67abfe4`](https://github.com/Dimas-oktavian17/oktanetflow/commit/67abfe4fcea63fee175f28ad4845ca154318bb6b) | 2026-05-08 05:31 | `feature/infra/linux/labs/ubuntu` | #58 → #61 | Commit | Dimas-oktavian17 | `chore(add): add sidebar and navigation for ubuntu section` |
| [`150f79b`](https://github.com/Dimas-oktavian17/oktanetflow/commit/150f79ba935c14fb8d3373ef50dce6f2955f5051) | 2026-05-08 05:05 | `development` | #60 → #61 | Merge | Dimas Oktavian | `Merge pull request #57 from Dimas-oktavian17/feature/infra/software/labs/convert-partitions` |
| [`bfc931b`](https://github.com/Dimas-oktavian17/oktanetflow/commit/bfc931b70c3e35690198eb9b6adb12e720b10fdd) | 2026-05-08 05:03 | `feature/infra/software/labs/convert-partitions` | #57 → #61 | Commit | Dimas-oktavian17 | `feat(content):  add convert partitions` |
| [`a11783a`](https://github.com/Dimas-oktavian17/oktanetflow/commit/a11783ac3285cd50c572d541a1d016c628437d5e) | 2026-05-08 05:02 | `feature/infra/software/labs/convert-partitions` | #57 → #61 | Commit | Dimas-oktavian17 | `chore(add): sidebar naviagation to partitions` |

### 2026-04-14 to 2026-04-22 · Proxmox VM, SSH, Dell iDRAC/Debian, MS Office & Cisco Static (PR #37–#56)

- **Added**: Major **Infrastructure** category rollout — Cisco Static Routing (**PR #37**), `/tools` slug cleanup & `/infra` placeholders (`aa8de4c`–`11d6958`), MikroTik CHR & Ubuntu Cloud Image on Proxmox (**PR #38–#44**), Linux SSH setup (**PR #45–#47**), Dell PowerEdge iDRAC & Debian ISO guides (**PR #48–#53**), and Software domain + Microsoft Office setup (**PR #54–#56**).

| Commit | Date & Time (WIB) | Origin Branch | PR Chain | Type | Author | Commit Message |
|---|---|---|---|---|---|---|
| [`d784ba4`](https://github.com/Dimas-oktavian17/oktanetflow/commit/d784ba45070b7ee80816e1b78809c7ec3b7d8999) | 2026-04-22 17:53 | `main` | #56 | Merge | Dimas Oktavian | `Merge pull request #56 from Dimas-oktavian17/staging` |
| [`942ac40`](https://github.com/Dimas-oktavian17/oktanetflow/commit/942ac40724d08dfe8d03ddab1fb98212ed379559) | 2026-04-22 17:51 | `staging` | #56 | Merge | Dimas Oktavian | `Merge pull request #55 from Dimas-oktavian17/development` |
| [`b96a441`](https://github.com/Dimas-oktavian17/oktanetflow/commit/b96a441feaa96216f84d4cb2a4e19a185cc3d54e) | 2026-04-22 17:51 | `development` | #55 → #56 | Merge | Dimas Oktavian | `Merge pull request #54 from Dimas-oktavian17/feature/infra/software/labs/microsoft-office` |
| [`8f62e5c`](https://github.com/Dimas-oktavian17/oktanetflow/commit/8f62e5cf4412edbeec9251c6c55ba8fbdf1d223b) | 2026-04-22 17:48 | `feature/infra/software/labs/microsoft-office` | #54 → #56 | Commit | Dimas-oktavian17 | `feat(content): add lab quick setup microsoft office` |
| [`7538d0c`](https://github.com/Dimas-oktavian17/oktanetflow/commit/7538d0c6644da49f64b084bebb48a65268667d87) | 2026-04-22 17:39 | `development` | #55 → #56 | Commit | Dimas-oktavian17 | `chore(add): software domain` |
| [`a27ac6c`](https://github.com/Dimas-oktavian17/oktanetflow/commit/a27ac6cc6abb758e1a5d51857f4c05feeb65b245) | 2026-04-22 14:37 | `main` | #53 | Merge | Dimas Oktavian | `Merge pull request #53 from Dimas-oktavian17/staging` |
| [`6381b0a`](https://github.com/Dimas-oktavian17/oktanetflow/commit/6381b0a635c6745e81dcc237332fbfdfe2350112) | 2026-04-22 14:30 | `staging` | #53 | Merge | Dimas Oktavian | `Merge pull request #52 from Dimas-oktavian17/development` |
| [`650e201`](https://github.com/Dimas-oktavian17/oktanetflow/commit/650e201b0b10e7e09e72fafc1c375254a1eb8074) | 2026-04-22 14:28 | `development` | #52 → #53 | Merge | Dimas Oktavian | `Merge pull request #51 from Dimas-oktavian17/feature/infra/server/labs/server-dell-r620-r630` |
| [`a511393`](https://github.com/Dimas-oktavian17/oktanetflow/commit/a5113938b7afdf7e1ce90ca97259c4980fbab555) | 2026-04-21 14:35 | `feature/infra/server/labs/server-dell-r620-r630` | #51 → #53 | Commit | Dimas-oktavian17 | `feat(content): add debian installation content` |
| [`cd99973`](https://github.com/Dimas-oktavian17/oktanetflow/commit/cd999733cc21054068d7998ff850d5ff3cb20c76) | 2026-04-17 14:41 | `main` | #50 | Merge | Dimas Oktavian | `Merge pull request #50 from Dimas-oktavian17/staging` |
| [`e172400`](https://github.com/Dimas-oktavian17/oktanetflow/commit/e1724000d169acece6dbc0bb12bf7c8540cb7c8a) | 2026-04-17 11:49 | `staging` | #50 | Merge | Dimas Oktavian | `Merge pull request #49 from Dimas-oktavian17/development` |
| [`6e79160`](https://github.com/Dimas-oktavian17/oktanetflow/commit/6e7916056667d98078ef7af6241a71c8d9740ca8) | 2026-04-17 11:47 | `development` | #49 → #50 | Merge | Dimas Oktavian | `Merge pull request #48 from Dimas-oktavian17/feature/infra/server/labs/server-dell-r620-r630` |
| [`a731f61`](https://github.com/Dimas-oktavian17/oktanetflow/commit/a731f611eab79e03eb5b50124e4289240be23bae) | 2026-04-17 11:45 | `feature/infra/server/labs/server-dell-r620-r630` | #48 → #50 | Commit | Dimas-oktavian17 | `feat(content): setup idrac` |
| [`3d90db0`](https://github.com/Dimas-oktavian17/oktanetflow/commit/3d90db0dcd33c613907d7a748e4ccf17a98f8e12) | 2026-04-17 11:32 | `development` | #49 → #50 | Commit | Dimas-oktavian17 | `chore(add): server path directories` |
| [`ecf1433`](https://github.com/Dimas-oktavian17/oktanetflow/commit/ecf14333eceb3e928dd287c9f7e4b1c343883a90) | 2026-04-15 16:56 | `main` | #47 | Merge | Dimas Oktavian | `Merge pull request #47 from Dimas-oktavian17/staging` |
| [`68b62de`](https://github.com/Dimas-oktavian17/oktanetflow/commit/68b62de9fadfaee48e767f5608a86ba395c22a0d) | 2026-04-15 16:54 | `staging` | #47 | Merge | Dimas Oktavian | `Merge pull request #46 from Dimas-oktavian17/development` |
| [`0797a3f`](https://github.com/Dimas-oktavian17/oktanetflow/commit/0797a3f944af84c1d6af6624626ff5352e6fbbbf) | 2026-04-15 16:53 | `development` | #46 → #47 | Merge | Dimas Oktavian | `Merge pull request #45 from Dimas-oktavian17/feature/infra/linux/labs/ssh` |
| [`58953c2`](https://github.com/Dimas-oktavian17/oktanetflow/commit/58953c2fa8266add10993ff1415c27995d802edb) | 2026-04-15 16:52 | `feature/infra/linux/labs/ssh` | #45 → #47 | Commit | Dimas-oktavian17 | `feat(content): add ssh setup content` |
| [`5c64e00`](https://github.com/Dimas-oktavian17/oktanetflow/commit/5c64e00597cf93b98857c33be272bd53929b569c) | 2026-04-15 10:27 | `main` | #44 | Merge | Dimas Oktavian | `Merge pull request #44 from Dimas-oktavian17/staging` |
| [`07d4eba`](https://github.com/Dimas-oktavian17/oktanetflow/commit/07d4eba2f8684b46d26615bb4d822cabac23d78c) | 2026-04-15 10:26 | `staging` | #44 | Merge | Dimas Oktavian | `Merge pull request #43 from Dimas-oktavian17/development` |
| [`0901b7f`](https://github.com/Dimas-oktavian17/oktanetflow/commit/0901b7fa6c43be6af3418d4ced795bf3ab067ea9) | 2026-04-15 10:25 | `development` | #43 → #44 | Merge | Dimas Oktavian | `Merge pull request #42 from Dimas-oktavian17/feature/infra/vm/labs/promox/ubuntu` |
| [`4aec417`](https://github.com/Dimas-oktavian17/oktanetflow/commit/4aec417ffdf9e789e059b356563dbc229a4a5a30) | 2026-04-15 10:24 | `feature/infra/vm/labs/promox/ubuntu` | #42 → #44 | Commit | Dimas-oktavian17 | `chore(update): add disc reconfiguration` |
| [`aff18ec`](https://github.com/Dimas-oktavian17/oktanetflow/commit/aff18ec0eb67cc13b0bffa9b1e11f154e364c5dd) | 2026-04-14 14:09 | `main` | #41 | Merge | Dimas Oktavian | `Merge pull request #41 from Dimas-oktavian17/staging` |
| [`b73b9c5`](https://github.com/Dimas-oktavian17/oktanetflow/commit/b73b9c58885a3c2aba663c94438ec8b669a51969) | 2026-04-14 14:08 | `staging` | #41 | Merge | Dimas Oktavian | `Merge pull request #40 from Dimas-oktavian17/development` |
| [`bfcdedf`](https://github.com/Dimas-oktavian17/oktanetflow/commit/bfcdedfc37ee6c8ce70e2c16779b007e62e21d37) | 2026-04-14 14:07 | `development` | #40 → #41 | Merge | Dimas Oktavian | `Merge pull request #39 from Dimas-oktavian17/feature/infra/vm/labs/promox/ubuntu` |
| [`64e281d`](https://github.com/Dimas-oktavian17/oktanetflow/commit/64e281db5497738e23b19676e8d4a155762aa590) | 2026-04-14 14:02 | `feature/infra/vm/labs/promox/ubuntu` | #39 → #41 | Commit | Dimas-oktavian17 | `feat(content): add ubuntu cloud image installation` |
| [`693afe2`](https://github.com/Dimas-oktavian17/oktanetflow/commit/693afe2146d01a2bf9327a8092510769d342e540) | 2026-04-14 11:55 | `development` | #40 → #41 | Merge | Dimas Oktavian | `Merge pull request #38 from Dimas-oktavian17/feature/infra/vm/labs/promox/mikrotik` |
| [`80fbcc5`](https://github.com/Dimas-oktavian17/oktanetflow/commit/80fbcc5aba72a8769f8b97101d59e8a80381af3c) | 2026-04-14 11:41 | `feature/infra/vm/labs/promox/mikrotik` | #38 → #41 | Commit | Dimas-oktavian17 | `feat(content): add chr router os installation on promox` |
| [`11d6958`](https://github.com/Dimas-oktavian17/oktanetflow/commit/11d6958cd0c576f9856871b5406ba30786d79cf1) | 2026-04-14 10:55 | `development` | #40 → #41 | Commit | Dimas-oktavian17 | `chore(add): placeholder files` |
| [`06d50ca`](https://github.com/Dimas-oktavian17/oktanetflow/commit/06d50ca14301e9bdc75c5052dbadaf2489d88759) | 2026-04-14 10:54 | `development` | #40 → #41 | Commit | Dimas-oktavian17 | `chore(add): manage path routing .mts: \infra` |
| [`aa8de4c`](https://github.com/Dimas-oktavian17/oktanetflow/commit/aa8de4c64a17266af2f462de1dc8c9cb6cdcee6a) | 2026-04-14 10:53 | `development` | #40 → #41 | Commit | Dimas-oktavian17 | `chore(rename): rename file more modular` |
| [`5cc75db`](https://github.com/Dimas-oktavian17/oktanetflow/commit/5cc75db3ac8c74b754bef334a1f244bf94c1187e) | 2026-04-14 09:58 | `development` | #40 → #41 | Merge | Dimas Oktavian | `Merge pull request #37 from Dimas-oktavian17/feature/labs/cisco/routers` |
| [`1ea9e46`](https://github.com/Dimas-oktavian17/oktanetflow/commit/1ea9e4612bbe327ff93d45d2b030a0632bb2b3e7) | 2026-04-14 09:54 | `feature/labs/cisco/routers` | #37 → #41 | Commit | Dimas-oktavian17 | `feat(content): create static basic routing for cisco` |
| [`2f453a3`](https://github.com/Dimas-oktavian17/oktanetflow/commit/2f453a3bf9483fa82cae728c46a8c948fb939594) | 2026-04-14 09:54 | `feature/labs/cisco/routers` | #37 → #41 | Commit | Dimas-oktavian17 | `chore(add): add warn wip badge` |

## Phase 2: Layer 2/3 Theory, UI Kit (shadcn-vue), Image Viewer & Early Utilities (February – April 2026)

### 2026-04-03 to 2026-04-09 · routing, static/dynamic routing, mikrotik & os_installation (PR #28–#36)

- **Added**: Layer 3 theory guides (`Routing`, `Static Routing`, `Dynamic Routing` via **PR #28, #32, #33**), Bootable USB OS Installer utility (**PR #29**), and initial MikroTik Static Routing lab with `.unl` topology (**PR #36**). *(Note: experimental commits on `feature/tools/vlsm` from April 1–6 are tracked separately under Unmerged Branches.)*

| Commit | Date & Time (WIB) | Origin Branch | PR Chain | Type | Author | Commit Message |
|---|---|---|---|---|---|---|
| [`72449ec`](https://github.com/Dimas-oktavian17/oktanetflow/commit/72449ecab42b935c02bd3a3df632ddad77a3413a) | 2026-04-09 08:51 | `development` | #40 → #41 | Merge | Dimas Oktavian | `Merge pull request #36 from Dimas-oktavian17/feature/labs/mikrotik/routers` |
| [`13d7ec4`](https://github.com/Dimas-oktavian17/oktanetflow/commit/13d7ec4a46744910eeb662be11862453ca45bfae) | 2026-04-08 23:55 | `feature/labs/mikrotik/routers` | #36 → #41 | Commit | Dimas-oktavian17 | `feat(content): static route labs mikrotik` |
| [`c1b417c`](https://github.com/Dimas-oktavian17/oktanetflow/commit/c1b417cec20a1db72dfffed5fd2c650482a01862) | 2026-04-08 16:26 | `main` | #35 | Merge | Dimas Oktavian | `Merge pull request #35 from Dimas-oktavian17/staging` |
| [`5fd22cf`](https://github.com/Dimas-oktavian17/oktanetflow/commit/5fd22cf267101796443c512a379ff97dc30052ef) | 2026-04-08 16:25 | `staging` | #35 | Merge | Dimas Oktavian | `Merge pull request #34 from Dimas-oktavian17/development` |
| [`e6f15a6`](https://github.com/Dimas-oktavian17/oktanetflow/commit/e6f15a66d8a44f45aeb665eda51cb804754f7fec) | 2026-04-08 15:33 | `development` | #34 → #35 | Merge | Dimas Oktavian | `Merge pull request #33 from Dimas-oktavian17/feature/dynamic-routing` |
| [`569a2cb`](https://github.com/Dimas-oktavian17/oktanetflow/commit/569a2cbba42997def642ec8dc25623160679e26f) | 2026-04-08 15:29 | `feature/dynamic-routing` | #33 → #35 | Commit | Dimas-oktavian17 | `feat(content): add dynamic routing` |
| [`b9ccd8c`](https://github.com/Dimas-oktavian17/oktanetflow/commit/b9ccd8c587f0e47b1968334002a7296f509cc1de) | 2026-04-08 11:29 | `development` | #34 → #35 | Merge | Dimas Oktavian | `Merge pull request #32 from Dimas-oktavian17/feature/static-routing` |
| [`0566665`](https://github.com/Dimas-oktavian17/oktanetflow/commit/05666652f1a36df7698b3ecf209f161dfe995c59) | 2026-04-07 16:59 | `feature/static-routing` | #32 → #35 | Commit | Dimas-oktavian17 | `feat(content): add static routing` |
| [`ed64ec9`](https://github.com/Dimas-oktavian17/oktanetflow/commit/ed64ec9031ff73db5e2b0e7503388faf9166922f) | 2026-04-07 15:25 | `main` | #31 | Merge | Dimas Oktavian | `Merge pull request #31 from Dimas-oktavian17/staging` |
| [`ec86a90`](https://github.com/Dimas-oktavian17/oktanetflow/commit/ec86a904cf46db391604927d4c9acfee9bb35de6) | 2026-04-07 15:22 | `staging` | #31 | Merge | Dimas Oktavian | `Merge pull request #30 from Dimas-oktavian17/development` |
| [`3185804`](https://github.com/Dimas-oktavian17/oktanetflow/commit/318580476ddfc3f2ed6b997ba612e9541be5d0a5) | 2026-04-07 14:32 | `development` | #30 → #31 | Merge | Dimas Oktavian | `Merge pull request #29 from Dimas-oktavian17/feature/tools/os_installation` |
| [`6a7fa29`](https://github.com/Dimas-oktavian17/oktanetflow/commit/6a7fa29bbe2ebc5fad4585e3b7cff86f4601b677) | 2026-04-07 14:28 | `feature/tools/os_installation` | #29 → #31 | Commit | Dimas-oktavian17 | `feat(content): add bootable os installation` |
| [`d4b595a`](https://github.com/Dimas-oktavian17/oktanetflow/commit/d4b595ae3e39aa2ac1d2839e3cbce5c070b4429a) | 2026-04-07 14:18 | `feature/tools/os_installation` | #29 → #31 | Commit | Dimas-oktavian17 | `chore(add): nav and sidebar configuration` |
| [`5e63662`](https://github.com/Dimas-oktavian17/oktanetflow/commit/5e63662bf010f948a04ec35ceac9cda73c2868ce) | 2026-04-03 20:44 | `development` | #30 → #31 | Merge | Dimas Oktavian | `Merge pull request #28 from Dimas-oktavian17/feature/routing` |
| [`1a20415`](https://github.com/Dimas-oktavian17/oktanetflow/commit/1a20415adff6ad92025742781df677b91cb75343) | 2026-04-03 20:42 | `feature/routing` | #28 → #31 | Commit | Dimas-oktavian17 | `feat(content): add routing guide` |

### 2026-03-28 to 2026-03-29 · mikrotik/capstone & rdp_wrapper (PR #22–#27)

- **Added**: MikroTik Basic Capstone lab using Winbox 4 (`feature/labs/mikrotik/capstone`, **PR #22–#24**) and multi-session RDP Wrapper guide (`feature/tools/rdp_wrapper`, **PR #25–#27**).

| Commit | Date & Time (WIB) | Origin Branch | PR Chain | Type | Author | Commit Message |
|---|---|---|---|---|---|---|
| [`356c78c`](https://github.com/Dimas-oktavian17/oktanetflow/commit/356c78c0fbe7ebb22f94b8875c1a9e7807869217) | 2026-03-29 12:45 | `main` | #27 | Merge | Dimas Oktavian | `Merge pull request #27 from Dimas-oktavian17/staging` |
| [`d579227`](https://github.com/Dimas-oktavian17/oktanetflow/commit/d5792275679a97a5f27ae0e8926476439f29ab3c) | 2026-03-29 12:44 | `staging` | #27 | Merge | Dimas Oktavian | `Merge pull request #26 from Dimas-oktavian17/development` |
| [`fca184e`](https://github.com/Dimas-oktavian17/oktanetflow/commit/fca184ee4c5acccb15d1139a46673cf1f93dde3a) | 2026-03-29 12:43 | `development` | #26 → #27 | Merge | Dimas Oktavian | `Merge pull request #25 from Dimas-oktavian17/feature/tools/rdp_wrapper` |
| [`fc8d80c`](https://github.com/Dimas-oktavian17/oktanetflow/commit/fc8d80cae2fbb6ee78b956329581144c4c780fdc) | 2026-03-29 12:41 | `feature/tools/rdp_wrapper` | #25 → #27 | Commit | Dimas-oktavian17 | `feat(content): rdp wrapper configuration` |
| [`f8bee01`](https://github.com/Dimas-oktavian17/oktanetflow/commit/f8bee01fe7dce61452ced3894143f3e26206e7dd) | 2026-03-29 12:41 | `feature/tools/rdp_wrapper` | #25 → #27 | Commit | Dimas-oktavian17 | `chore(add): added tools sidebar link` |
| [`ab82830`](https://github.com/Dimas-oktavian17/oktanetflow/commit/ab82830941b62bbb4b81be2cc0ea42915af42690) | 2026-03-29 07:14 | `main` | #24 | Merge | Dimas Oktavian | `Merge pull request #24 from Dimas-oktavian17/staging` |
| [`7e200ad`](https://github.com/Dimas-oktavian17/oktanetflow/commit/7e200ad2acafdc223f27a50772ea7650a9612fdd) | 2026-03-29 07:06 | `staging` | #24 | Merge | Dimas Oktavian | `Merge pull request #23 from Dimas-oktavian17/development` |
| [`9ef569c`](https://github.com/Dimas-oktavian17/oktanetflow/commit/9ef569ca018e85fc8520c5e413f0fed1e54f7f3f) | 2026-03-28 19:50 | `development` | #23 → #24 | Merge | Dimas Oktavian | `Merge pull request #22 from Dimas-oktavian17/feature/labs/mikrotik/capstone` |
| [`829f455`](https://github.com/Dimas-oktavian17/oktanetflow/commit/829f45502a7453b64f6ddb5031acc54a27357812) | 2026-03-28 19:43 | `feature/labs/mikrotik/capstone` | #22 → #24 | Commit | Dimas-oktavian17 | `feat(content): add miktrotik capstone dasar via Winbox 4` |
| [`64616b6`](https://github.com/Dimas-oktavian17/oktanetflow/commit/64616b60c9d57a60f14b04e08581d7231be5c462) | 2026-03-28 18:54 | `feature/labs/mikrotik/capstone` | #22 → #24 | Commit | Dimas-oktavian17 | `chore: add labs mikrotik in the side, nav` |

### 2026-03-06 to 2026-03-16 · vlans, stp, labs/switch, labs/vlans & shadcn-vue (PR #8–#21)

- **UI & DX Decision**: Integrated Tailwind CSS, `class-variance-authority`, `shadcn-vue` (`ButtonVue`), `@davidingplus/vitepress-image-viewer`, VitePress local search, and TOC `outline` structure to support interactive topology previews and `.pkt` downloads.
- **Added**: VLAN & STP theory guides (**PR #8–#14**), Basic Switch Lab (**PR #15**), VLAN & Trunking Lab 01 (**PR #16–#18**), and Router-on-a-Stick (ROAS) Lab 02 (**PR #19–#21**).

| Commit | Date & Time (WIB) | Origin Branch | PR Chain | Type | Author | Commit Message |
|---|---|---|---|---|---|---|
| [`c9822cc`](https://github.com/Dimas-oktavian17/oktanetflow/commit/c9822cc56c6973132ff57ba47c00d2ee7aa7cb75) | 2026-03-16 13:14 | `main` | #21 | Merge | Dimas Oktavian | `Merge pull request #21 from Dimas-oktavian17/staging` |
| [`a36f8f0`](https://github.com/Dimas-oktavian17/oktanetflow/commit/a36f8f076d4be93ef819089471d47337319ede53) | 2026-03-16 13:11 | `staging` | #21 | Merge | Dimas Oktavian | `Merge pull request #20 from Dimas-oktavian17/development` |
| [`22e0d90`](https://github.com/Dimas-oktavian17/oktanetflow/commit/22e0d90ccc9c2803064dcb433eb6cec8f2c5e1b0) | 2026-03-16 13:10 | `development` | #20 → #21 | Merge | Dimas Oktavian | `Merge pull request #19 from Dimas-oktavian17/feature/labs/vlans` |
| [`74c90a4`](https://github.com/Dimas-oktavian17/oktanetflow/commit/74c90a4bf9bf4da33e6a2b274181346b1e683e1b) | 2026-03-16 12:56 | `feature/labs/vlans` | #19 → #21 | Commit | Dimas-oktavian17 | `feat(content): add labs roas(router-on-a-stick)` |
| [`c311133`](https://github.com/Dimas-oktavian17/oktanetflow/commit/c311133d6320c0549b0cb8f95d397a6e6584408a) | 2026-03-16 12:56 | `feature/labs/vlans` | #19 → #21 | Commit | Dimas-oktavian17 | `chore(docs): add outline to improve TOC structure` |
| [`cfc943b`](https://github.com/Dimas-oktavian17/oktanetflow/commit/cfc943be195d1f7e1f5a36cecf6d106d767e3293) | 2026-03-16 10:01 | `feature/labs/vlans` | #19 → #21 | Commit | Dimas-oktavian17 | `feat(dev): add search feature into docs.` |
| [`4446fe0`](https://github.com/Dimas-oktavian17/oktanetflow/commit/4446fe0bd16c85c40001a346da39991360154900) | 2026-03-12 16:18 | `main` | #18 | Merge | Dimas Oktavian | `Merge pull request #18 from Dimas-oktavian17/staging` |
| [`1d4d1d3`](https://github.com/Dimas-oktavian17/oktanetflow/commit/1d4d1d3bc92c14aaaa7a01bc31bd20c44778acc6) | 2026-03-12 16:17 | `staging` | #18 | Merge | Dimas Oktavian | `Merge pull request #17 from Dimas-oktavian17/development` |
| [`f38ce75`](https://github.com/Dimas-oktavian17/oktanetflow/commit/f38ce756bde986603af91d69ccd32dddfb6903b7) | 2026-03-12 16:13 | `development` | #17 → #18 | Merge | Dimas Oktavian | `Merge pull request #16 from Dimas-oktavian17/feature/labs/vlans` |
| [`7b7e6d4`](https://github.com/Dimas-oktavian17/oktanetflow/commit/7b7e6d463375cd47dd7bd578ea2f0271f8130032) | 2026-03-12 16:11 | `feature/labs/vlans` | #16 → #18 | Commit | Dimas-oktavian17 | `chore(link): redirect to correct path material` |
| [`0e5f496`](https://github.com/Dimas-oktavian17/oktanetflow/commit/0e5f4967a9ed3e8f7e298ded004ebb64e5063d83) | 2026-03-12 16:11 | `feature/labs/vlans` | #16 → #18 | Commit | Dimas-oktavian17 | `feat(content): add Lab 01: Dasar VLAN & Trunking` |
| [`4b32189`](https://github.com/Dimas-oktavian17/oktanetflow/commit/4b3218900157fc3ff87d193b0e56d2d77fd78a71) | 2026-03-12 16:09 | `feature/labs/vlans` | #16 → #18 | Commit | Dimas-oktavian17 | `chore(dependencies): add @davidingplus/vitepress-image-viewer and setup image-viewer` |
| [`58b7b47`](https://github.com/Dimas-oktavian17/oktanetflow/commit/58b7b4768ecfdc4e33d1ae4d7f091b78f6ad7905) | 2026-03-12 09:39 | `development` | #17 → #18 | Merge | Dimas Oktavian | `Merge pull request #15 from Dimas-oktavian17/feature/labs/switch` |
| [`7d517f2`](https://github.com/Dimas-oktavian17/oktanetflow/commit/7d517f29ac2f7b9b8a20fe67d8c129f046748830) | 2026-03-11 19:55 | `feature/labs/switch` | #15 → #18 | Commit | Dimas-oktavian17 | `feat(ui): add shadcn-vue button component and theme setup` |
| [`c60c3c1`](https://github.com/Dimas-oktavian17/oktanetflow/commit/c60c3c1b523083551e4e860d75175dd90fd16156) | 2026-03-11 19:52 | `feature/labs/switch` | #15 → #18 | Commit | Dimas-oktavian17 | `chore(config): setup tailwind, tsconfig, and vitepress theme` |
| [`2f3aa77`](https://github.com/Dimas-oktavian17/oktanetflow/commit/2f3aa77bb7b2f0aab55769768cb80f6978fd01f0) | 2026-03-11 19:51 | `feature/labs/switch` | #15 → #18 | Commit | Dimas-oktavian17 | `chore(deps): add shadcn-vue and cva dependencies` |
| [`789a031`](https://github.com/Dimas-oktavian17/oktanetflow/commit/789a031c04163f1207c1bf19787666284c3b098d) | 2026-03-11 19:50 | `feature/labs/switch` | #15 → #18 | Commit | Dimas-oktavian17 | `feat(content): add lab switch dasar with topology and pkt file` |
| [`ec54d86`](https://github.com/Dimas-oktavian17/oktanetflow/commit/ec54d860cf491f2bf6cdeae67908f9db9bf846e9) | 2026-03-11 15:18 | `main` | #14 | Merge | Dimas Oktavian | `Merge pull request #14 from Dimas-oktavian17/staging` |
| [`e3135e5`](https://github.com/Dimas-oktavian17/oktanetflow/commit/e3135e59fda07f6aea15b09e5e9698718f195ba7) | 2026-03-11 15:17 | `staging` | #14 | Merge | Dimas Oktavian | `Merge pull request #13 from Dimas-oktavian17/development` |
| [`27e6edf`](https://github.com/Dimas-oktavian17/oktanetflow/commit/27e6edfb9cea66aed7a4f3a7ab27e80126c87af6) | 2026-03-11 15:16 | `development` | #13 → #14 | Merge | Dimas Oktavian | `Merge pull request #12 from Dimas-oktavian17/feature/stp` |
| [`48675f4`](https://github.com/Dimas-oktavian17/oktanetflow/commit/48675f4a473367521406496dbda4a197e3f03644) | 2026-03-10 21:51 | `feature/stp` | #12 → #14 | Commit | Dimas-oktavian17 | `feat(content): add STP concept guide` |
| [`79520c5`](https://github.com/Dimas-oktavian17/oktanetflow/commit/79520c5ebc1926b7dfc4e73cde3abbce557067e3) | 2026-03-06 13:30 | `main` | #10 | Merge | Dimas Oktavian | `Merge pull request #10 from Dimas-oktavian17/staging` |
| [`c36b231`](https://github.com/Dimas-oktavian17/oktanetflow/commit/c36b2319951c583fc4178f95fec9c04bafc4b8fa) | 2026-03-06 13:29 | `staging` | #10 | Merge | Dimas Oktavian | `Merge pull request #9 from Dimas-oktavian17/development` |
| [`d69fb86`](https://github.com/Dimas-oktavian17/oktanetflow/commit/d69fb86372dc3877ea43fd7758e0de0825633c19) | 2026-03-06 13:26 | `development` | #9 → #10 | Merge | Dimas Oktavian | `Merge pull request #8 from Dimas-oktavian17/feature/vlans` |
| [`7c8c5f5`](https://github.com/Dimas-oktavian17/oktanetflow/commit/7c8c5f5964eaa9311529d33a67f496546996b28d) | 2026-03-06 08:45 | `feature/vlans` | #8 → #10 | Commit | Dimas-oktavian17 | `feat(content): add VLANs concept guide` |

### 2026-02-05 to 2026-02-15 · feature/tcp-udp & feature/switch-consepts (PR #4–#7)

- **Added & Fixed**: Stopped tracking `.vitepress/cache` artifacts in Git (`f1137ab`, `14df9df`), integrated `vitepress-mermaid-renderer` (`81ff6d8`), and published **TCP/UDP** (**PR #4/#5**) and **Switch Concept** (**PR #6/#7**) guides.

| Commit | Date & Time (WIB) | Origin Branch | PR Chain | Type | Author | Commit Message |
|---|---|---|---|---|---|---|
| [`d2ff843`](https://github.com/Dimas-oktavian17/oktanetflow/commit/d2ff84301da1a02f5997a3e3b2b6d58352aa0828) | 2026-02-15 20:34 | `main` | #7 | Merge | Dimas Oktavian | `Merge pull request #7 from Dimas-oktavian17/development` |
| [`8a95d47`](https://github.com/Dimas-oktavian17/oktanetflow/commit/8a95d47813555b1957854315ea927b1d61f04354) | 2026-02-15 20:32 | `development` | #7 | Merge | Dimas Oktavian | `Merge pull request #6 from Dimas-oktavian17/feature/switch-consepts` |
| [`45519b0`](https://github.com/Dimas-oktavian17/oktanetflow/commit/45519b0fdf8f811c0d3de95989bb46f57eecc297) | 2026-02-15 20:27 | `feature/switch-consepts` | #6 → #7 | Commit | Dimas-oktavian17 | `feat(switch-consepts): add switch concept guide` |
| [`5007e54`](https://github.com/Dimas-oktavian17/oktanetflow/commit/5007e545ab35dc73040311b24094aeaccdd7e662) | 2026-02-14 16:57 | `main` | #5 | Merge | Dimas Oktavian | `Merge pull request #5 from Dimas-oktavian17/development` |
| [`5b34d73`](https://github.com/Dimas-oktavian17/oktanetflow/commit/5b34d73956050e31f03ed5b3c605ccd73522cf57) | 2026-02-14 16:54 | `development` | #5 | Merge | Dimas Oktavian | `Merge pull request #4 from Dimas-oktavian17/feature/tcp-udp` |
| [`aa0f9a1`](https://github.com/Dimas-oktavian17/oktanetflow/commit/aa0f9a1c1163d7359372c020e3c93e98f8e62857) | 2026-02-14 16:53 | `feature/tcp-udp` | #4 → #5 | Commit | Dimas-oktavian17 | `feat(content): add new content about tcp-udp` |
| [`8772860`](https://github.com/Dimas-oktavian17/oktanetflow/commit/8772860f5d4ce65ba5687fa562ebba178a1859a7) | 2026-02-14 13:25 | `feature/tcp-udp` | #4 → #5 | Merge | Dimas-oktavian17 | `Merge branch 'feature/tcp-udp' of github.com:Dimas-oktavian17/oktanetflow into feature/tcp-udp` |
| [`9cc06d7`](https://github.com/Dimas-oktavian17/oktanetflow/commit/9cc06d75fefe806c2100a6b61b5c7c265428be0d) | 2026-02-05 21:32 | `feature/tcp-udp` | #4 → #5 | Commit | Dimas-oktavian17 | `docs(WIP): created content summary about TCP` |
| [`87c2c74`](https://github.com/Dimas-oktavian17/oktanetflow/commit/87c2c74667316f74b9e45ad19778271eb777f6c4) | 2026-02-05 21:30 | `feature/tcp-udp` | #5 | Commit | Dimas-oktavian17 | `WIP: created content summary about TCP` |
| [`81ff6d8`](https://github.com/Dimas-oktavian17/oktanetflow/commit/81ff6d8ce1a0a509246ada7b55f9aadf29007c7d) | 2026-02-05 20:51 | `feature/tcp-udp` | #4 → #5 | Commit | Dimas-oktavian17 | `feat: add plugin mermaid with default config` |
| [`14df9df`](https://github.com/Dimas-oktavian17/oktanetflow/commit/14df9df8adb4aa714fef2151dc997adb8740a4ef) | 2026-02-05 20:51 | `feature/tcp-udp` | #4 → #5 | Commit | Dimas-oktavian17 | `chore: ignore cache files corectly` |
| [`f1137ab`](https://github.com/Dimas-oktavian17/oktanetflow/commit/f1137ab2b25e3da06fc289c4a4d1b82443695395) | 2026-02-05 20:50 | `feature/tcp-udp` | #4 → #5 | Commit | Dimas-oktavian17 | `chore: stop tracking vitepress cache` |

## Phase 1: Project Initialization & [v1.0.0-beta] Release (January – February 2026)

### 2026-02-04 to 2026-02-05 · Tag v1.0.0-beta, Initial i18n & Core Pages (PR #1–#3)

- **Release `[v1.0.0-beta]` (`bdda635`)**: Tagged the first public beta release with `about/{project,team,changelog}.md`, GitHub repository link, relocating `VlsmCalc.vue` into `.vitepress/theme/components/`, and pruning legacy placeholder labs.
- **Structure & Templates (`PR #1`, `#3`, `6782cdd`)**: Initial i18n configuration experiment (`feature/internalization`), folder normalization from `layer 2`/`layer 3` to kebab-case `layer-2`/`layer-3` (`febed63`), GitHub Releases link (`b51ab84`), and `.github/ISSUE_TEMPLATE/` forms.
- *(Historical note: the initial `changelog.md` previously displayed `2025-02-05`; the actual Git commit & tag timestamp for `v1.0.0-beta` is `2026-02-05`.)*

| Commit | Date & Time (WIB) | Origin Branch | PR Chain | Type | Author | Commit Message |
|---|---|---|---|---|---|---|
| [`6782cdd`](https://github.com/Dimas-oktavian17/oktanetflow/commit/6782cdd5c9192f6fc76b798cea0d131705a2db92) | 2026-02-05 13:54 | `main` | - | Commit | Dimas Oktavian | `Update issue templates` |
| [`024b900`](https://github.com/Dimas-oktavian17/oktanetflow/commit/024b900d7216f639e7a92ea691607e3587f802d3) | 2026-02-05 13:50 | `main` | #3 | Merge | Dimas Oktavian | `Merge pull request #3 from Dimas-oktavian17/development` |
| [`b51ab84`](https://github.com/Dimas-oktavian17/oktanetflow/commit/b51ab84163fdcf9fb84a5ca90cdb7340c8caf2b7) | 2026-02-05 13:48 | `development` | #3 | Commit | Dimas-oktavian17 | `chore: added link to Github Releases` |
| [`febed63`](https://github.com/Dimas-oktavian17/oktanetflow/commit/febed63584b3196f51dca4bb36ad8b3fcf7fc84e) | 2026-02-05 13:45 | `development` | #3 | Commit | Dimas-oktavian17 | `fix: the structure of folder name` |
| [`55ef056`](https://github.com/Dimas-oktavian17/oktanetflow/commit/55ef0566d2195357eb9259bc85611da03336f10b) | 2026-02-05 13:45 | `development` | #3 | Commit | Dimas-oktavian17 | `chore: remove unused and old templates guideline` |
| [`bdda635`](https://github.com/Dimas-oktavian17/oktanetflow/commit/bdda635718b3e3f9eeda53e120da6911ad53e7de) | 2026-02-05 13:26 | `main` | #2 | Merge | Dimas Oktavian | `Merge pull request #2 from Dimas-oktavian17/development` |
| [`43c0698`](https://github.com/Dimas-oktavian17/oktanetflow/commit/43c0698d540ac22c35eab399a688bc16c4a6cc97) | 2026-02-05 13:25 | `development` | #2 | Commit | Dimas-oktavian17 | `chore: edit simpler pages changelog` |
| [`48885ce`](https://github.com/Dimas-oktavian17/oktanetflow/commit/48885ce931f6e66c57bd47e22c970828e5777b71) | 2026-02-05 13:25 | `development` | #2 | Commit | Dimas-oktavian17 | `feat(config): add github project link` |
| [`80fcf9e`](https://github.com/Dimas-oktavian17/oktanetflow/commit/80fcf9ed1af3d6250eba76bb1d37fa09d5066312) | 2026-02-05 13:18 | `development` | #2 | Commit | Dimas-oktavian17 | `chore: move vue component into theme folders` |
| [`ad8ec96`](https://github.com/Dimas-oktavian17/oktanetflow/commit/ad8ec96b56151d89f1baacb846bd44f2da83f5cf) | 2026-02-05 13:15 | `development` | #2 | Commit | Dimas-oktavian17 | `chore: remove tools toplogy at nav section` |
| [`34b7df3`](https://github.com/Dimas-oktavian17/oktanetflow/commit/34b7df360e95a1fc99d4d971a1a82706c9c192e3) | 2026-02-05 13:13 | `development` | #2 | Commit | Dimas-oktavian17 | `feat: remove outdated lab documentation for Cisco, Juniper, and MikroTik ecosystems` |
| [`199b6db`](https://github.com/Dimas-oktavian17/oktanetflow/commit/199b6dbcae14004c748b141b2840363f48983695) | 2026-02-05 11:58 | `development` | #2 | Commit | Dimas-oktavian17 | `docs: added starter .md guidelines` |
| [`bb673a3`](https://github.com/Dimas-oktavian17/oktanetflow/commit/bb673a30e872567b683fe5badba79ec565c9a9c1) | 2026-02-05 11:51 | `development` | #2 | Commit | Dimas-oktavian17 | `chore: enable all readme.md files` |
| [`dbabf5e`](https://github.com/Dimas-oktavian17/oktanetflow/commit/dbabf5e643397d3deb7609d5f82d96e22a2a7559) | 2026-02-05 07:18 | `development` | #2 | Merge | Dimas-oktavian17 | `Merge branch 'development' of github.com:Dimas-oktavian17/oktanetflow into development` |
| [`27cefe3`](https://github.com/Dimas-oktavian17/oktanetflow/commit/27cefe3e9995da273b24d87ea2bd680110984b86) | 2026-02-05 07:18 | `development` | #2 | Commit | Dimas-oktavian17 | `chore: enable vite config` |
| [`db85200`](https://github.com/Dimas-oktavian17/oktanetflow/commit/db85200f0ead51a661eb7f0374e5e57bd52586b6) | 2026-02-04 23:57 | `development` | PR #1 (via #2) | Merge | Dimas Oktavian | `Merge pull request #1 from Dimas-oktavian17/feature/internalization` |
| [`5993982`](https://github.com/Dimas-oktavian17/oktanetflow/commit/5993982c154b1933ccdabadfad7313f2d4dbc71c) | 2026-02-04 23:51 | `feature/internalization` | #1 → #2 | Commit | Dimas-oktavian17 | `chore: added beta information at footer section` |
| [`b6caefd`](https://github.com/Dimas-oktavian17/oktanetflow/commit/b6caefdd53695beac67cebe02daf69b182b314fd) | 2026-02-04 23:49 | `feature/internalization` | #1 → #2 | Commit | Dimas-oktavian17 | `feat: add home page en version` |
| [`9ddc77d`](https://github.com/Dimas-oktavian17/oktanetflow/commit/9ddc77d4ae3509e00fcfd79505a34ca2181ff5dd) | 2026-02-04 23:25 | `feature/internalization` | #1 → #2 | Commit | Dimas-oktavian17 | `styles: Last Updated text` |
| [`e14a338`](https://github.com/Dimas-oktavian17/oktanetflow/commit/e14a338d00b35d4ac26c69d717dd5e4b0910c09e) | 2026-02-04 22:21 | `feature/internalization` | #1 → #2 | Commit | Dimas-oktavian17 | `feat: added basic config internalization` |

### 2026-01-22 · main — Repository Initialization & VitePress Deployment

- **Foundation Init**: Initialized repository with MIT License (`8bb73c4`), scaffolded VitePress docs (`3fb5207`), removed accidentally tracked `node_modules/` via `.gitignore` (`69f774f`–`7ec7cdf`), fixed initial deployment dead-link config (`fb48a63`), and moved `oktanetflow.png` into `docs/public/` (`04cf33f`, `fc13d2f`).

| Commit | Date & Time (WIB) | Origin Branch | PR Chain | Type | Author | Commit Message |
|---|---|---|---|---|---|---|
| [`fc13d2f`](https://github.com/Dimas-oktavian17/oktanetflow/commit/fc13d2f0bdd07b37f530e4ea254c32937cb3af7f) | 2026-01-22 19:56 | `main` | - | Commit | Dimas-oktavian17 | `fix: fixing by move into public` |
| [`04cf33f`](https://github.com/Dimas-oktavian17/oktanetflow/commit/04cf33f7d5ce4a4192542f331b08e906a6ce9a9f) | 2026-01-22 19:52 | `main` | - | Commit | Dimas-oktavian17 | `fix: fixing logo icon home` |
| [`fb48a63`](https://github.com/Dimas-oktavian17/oktanetflow/commit/fb48a637e5dac7dde973b2ae60efcf11e8b4da3c) | 2026-01-22 19:45 | `main` | - | Commit | Dimas-oktavian17 | `fix: fixing deployments by ignore deadlinks` |
| [`7ec7cdf`](https://github.com/Dimas-oktavian17/oktanetflow/commit/7ec7cdf39e7980b17d14c1d293d69bbff9ece98c) | 2026-01-22 19:27 | `main` | - | Commit | Dimas-oktavian17 | `chore: deleted docs ignored` |
| [`06b0296`](https://github.com/Dimas-oktavian17/oktanetflow/commit/06b029686b7931e8f557475f0baa3729e9d7963e) | 2026-01-22 19:27 | `main` | - | Commit | Dimas-oktavian17 | `fix: add ignore list` |
| [`69f774f`](https://github.com/Dimas-oktavian17/oktanetflow/commit/69f774fa6e4df5f74cf90b54a5764f309f74c57e) | 2026-01-22 19:21 | `main` | - | Commit | Dimas-oktavian17 | `feat: add ignored` |
| [`3fb5207`](https://github.com/Dimas-oktavian17/oktanetflow/commit/3fb520789cb9ca7637fd59bcb48005a26a9df59e) | 2026-01-22 19:16 | `main` | - | Commit | Dimas-oktavian17 | `feat: init vitepress docs` |
| [`8bb73c4`](https://github.com/Dimas-oktavian17/oktanetflow/commit/8bb73c4ae14d2f1cbd1114cc3450fa0a0e7d133d) | 2026-01-22 19:08 | `main` | - | Commit | Dimas Oktavian | `Initial commit` |

## Unmerged Branches & Local References

### 2026-04-01 to 2026-04-06 · feature/tools/vlsm (Unmerged / Superseded by SPEC-02)

- **Status**: <Badge type="warning" text="Unmerged / Superseded" /> — Contains an earlier VLSM migration attempt from a legacy repository using Pinia, `@unovis/vue`, and `vue-json-excel3`. It remained unmerged and was superseded by the zero-extra-dependency TypeScript architecture in `SPEC-02` (`feature/languages`, `2026-12-02`).

| Commit | Date & Time (WIB) | Origin Branch | PR Chain | Type | Author | Commit Message |
|---|---|---|---|---|---|---|
| [`f31fb56`](https://github.com/Dimas-oktavian17/oktanetflow/commit/f31fb56c070f779b902b7fa3d004b4dcef3bbe08) | 2026-04-06 23:34 | `feature/tools/vlsm` | - | Commit | Dimas-oktavian17 | `chore(config): config and setup proper path installation based on migration and added alert component` |
| [`ad49238`](https://github.com/Dimas-oktavian17/oktanetflow/commit/ad4923866acadf1719c6ff7d78dee0f30547dc2a) | 2026-04-01 15:23 | `feature/tools/vlsm` | - | Commit | Dimas-oktavian17 | `feature(add): add list vlsm from old repository ─ components/ ─ views/ ─ composables/ ─ store/ ─ types/ ─ utils/` |
| [`42b2257`](https://github.com/Dimas-oktavian17/oktanetflow/commit/42b2257d0a896c7ad9d35dce0c56b50612b2a7c0) | 2026-04-01 15:19 | `feature/tools/vlsm` | - | Commit | Dimas-oktavian17 | `chore(add): install dependencies - @unovis/ts - @unovis/vue - @vueuse/core - pinia - vue-json-excel3` |

### 2026-03-16 · staging — Unmerged Local Commit (VitePress Cache)

- **Status**: <Badge type="warning" text="Unmerged Local" /> — Remote `origin/staging` reached `82e908e` (`PR #71`, `2026-08-10`), whereas the local `staging` ref points to commit `ed938a6` (`2026-03-16`, `feat: idk`), which staged 170 `docs/.vitepress/cache/deps/` files and was intentionally never merged to `main`.

| Commit | Date & Time (WIB) | Origin Branch | PR Chain | Type | Author | Commit Message |
|---|---|---|---|---|---|---|
| [`ed938a6`](https://github.com/Dimas-oktavian17/oktanetflow/commit/ed938a626263c7518ccc2c66cd598ecbeed40957) | 2026-03-16 13:16 | `staging` | - | Commit | Dimas-oktavian17 | `feat: idk` |

## Versioning & Tracking Policy

- **Major Releases**: Significant structural or architectural changes that alter site navigation, multi-locale routing, or core tooling.
- **Minor Releases**: New interactive features (`SPEC-*`), vendor lab modules, or infrastructure automation playbooks.
- **Patches**: Bug fixes, scanner hotfixes, asset migrations, and incremental content refinements.
- **Local Git Stash Exclusion**: Two internal Git stash objects (`562ed3d` and `f90ec37`, created `2026-04-22` on `development`) are excluded from the 266 commit count because they are workspace stash metadata rather than branch commits.

## Feedback & Suggestions

We greatly value community feedback.
If you discover a bug, dead link, or have suggestions for new networking labs, please open an issue on our [GitHub Repository](https://github.com/Dimas-oktavian17/oktanetflow/issues) or explore [Support Oktanetflow](/en/about/support).

---

_For live repository tags and release archives, visit [GitHub Releases](https://github.com/Dimas-oktavian17/oktanetflow/releases)._
