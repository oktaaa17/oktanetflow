# SPEC-10: Oktaflow v2.0.0 Multi-Subdomain Ecosystem Migration (`oktaflow.web.id`)

> **Status:** Completed & Verified (`pnpm test` + `pnpm build:vercel` across all 7 sites)  
> **Version Target:** `v1.0.0-beta` → **`v2.0.0`**  
> **Primary Domain:** `oktaflow.web.id` (Cloudflare Wildcard DNS + Single Vercel Project)  
> **Legacy & Default Fallback:** `oktanetflow.vercel.app` & `net.oktaflow.web.id` (all existing `docs/` content & structure preserved untouched)  
> **Scope:** Single-codebase multi-field platform (`docs/` as `net` + `sites/{root,sys,host,data,edit,fit}/`), shared VitePress 2 + Tailwind CSS v4 + Reka UI theme, `SubdomainSwitcher` dropdown, content-based isolation (`companion`, `lofi`, `learning`, `home-fx`, `videos`, `tour`, storage namespacing), Cloudflare + Vercel dynamic wildcard routing, `beta -> v2` branding, and `changelog.md` v2 update.

---

## 1. Objective

### Problem Statement
Oktanetflow (`v1.0.0-beta`) currently lives as a single networking-and-infra documentation site at `oktanetflow.vercel.app` inside `docs/`. As learning notes expand across multiple engineering and creative disciplines (Networking, Linux Sysadmin, Server Hosting, Data Engineering, Motion Editing, and Fitness/Hypertrophy), mixing everything under one top-level navigation dilutes focus for recruiters, engineers, and learners. At the same time:
1. Duplicating `package.json`, `node_modules`, and UI theme components across 7 separate repositories creates maintenance overhead and wastes memory/disk.
2. Existing Oktanetflow content, URLs, `.sh` curl endpoints, and bilingual `id`/`en` parity (`docs/`) must remain intact without breaking existing links or user `localStorage` data.
3. All subdomains under `oktaflow.web.id` should bind dynamically via Cloudflare without manually creating DNS records or separate Vercel projects for every single field.

### Goal
Evolve Oktanetflow (`v1.0.0-beta`) into **Oktaflow Ecosystem v2.0.0** using a **Single Codebase, Multi-Field Subdomain** architecture:
1. **Zero Disruption to Oktanetflow (`docs/` = `net`):** Keep `docs/` in-place with all existing guides, labs, public assets, scripts, and 1:1 `id`/`en` parity intact. Both `net.oktaflow.web.id` and the legacy `oktanetflow.vercel.app` (plus any unknown subdomain) resolve to `net` as default fallback.
2. **6 New Context-Adapted Field Sites (`sites/*`):** Add `root` (`oktaflow.web.id`), `sys`, `host`, `data`, `edit`, and `fit` under `sites/`, mirroring Oktanetflow's structured bilingual layout (`id` + `/en/`, `guide/`, domain-adapted sections, `tools/`, `about/`) with graceful **WIP (`soon`)** fallback pages (`<WipBanner />` + `<Badge type="tip" text="soon" />`).
3. **100% Shared Platform UI + Content-Only Isolation:** Share the entire VitePress 2 + Tailwind CSS v4 + shadcn-vue + Reka UI platform (Appearance/5 themes, Study Studio audio/TTS engine, Tour overlay, ImageViewer, Mermaid, Zen Mode, QRIS Support, and a new `SubdomainSwitcher` navbar dropdown), isolating **only content data packs** (companion sprites/quotes, Lo-Fi track metadata, Kamus/glossary, quizzes, CLI matrix, roadmap, track registry, home hero FX/ticker, videos, and tour copy) keyed by active subdomain with `'net'` as fallback.
4. **Dynamic Wildcard Binding on Cloudflare + 1 Vercel Project:** Assemble all 7 built sites into a unified `dist/_sites/<key>/` bundle on **1 Vercel project** (Hobby-compatible), paired with a Cloudflare `*` wildcard DNS record and lightweight Cloudflare Edge Router Worker so `*.oktaflow.web.id` binds dynamically without per-subdomain manual setup.
5. **Version Upgrade (`beta -> v2`) & Changelog:** Update footer/branding from `Versi Beta` / `Beta Version` to `Oktaflow v2.0.0` and document the complete v2 migration in `docs/about/changelog.md` and `docs/en/about/changelog.md`.

### Subdomain & Field Map (`oktaflow.web.id`)

| Key | Production Host | Dev Port | Zone | Status | Content Source & Focus |
|---|---|---|---|---|---|
| **`root`** | `oktaflow.web.id` | `5170` | `portal` | `active` | Main portal: profile summary, Engineering & Creative Hub cards, CV/contact links |
| **`net`** | `net.oktaflow.web.id` *(+ `oktanetflow.vercel.app` fallback)* | `5171` | `engineering` | `active` | **Existing `docs/` unchanged:** Networking, Packet Flows, Cisco/MikroTik/Juniper/Ruijie, Infra labs, VLSM |
| **`sys`** | `sys.oktaflow.web.id` | `5172` | `engineering` | `active` | Sysadmin & Automation: Linux (RHEL/Ubuntu/Debian), Ansible playbooks, Bash, hardening *(WIP structure)* |
| **`host`** | `host.oktaflow.web.id` | `5173` | `engineering` | `active` | Hosting & Server Ops: Proxmox VE, RAID, DNS/cPanel/Plesk, incident post-mortems *(WIP structure)* |
| **`data`** | `data.oktaflow.web.id` | `5174` | `engineering` | `parked` | Data Engineering: ETL/ELT pipelines, SQL modeling, Polars/Pandas, Airflow/dbt *(WIP parked)* |
| **`edit`** | `edit.oktaflow.web.id` | `5175` | `creative` | `sandbox` | Motion & Editing Lab: keyframes, pacing, color grading, technical diagram animation *(WIP sandbox)* |
| **`fit`** | `fit.oktaflow.web.id` | `5176` | `creative` | `active` | Gym & Hypertrophy Log: progressive overload, training splits, nutrition/meal prep *(WIP structure)* |

---

## 2. Tech Stack

- **Static Site Generator:** VitePress `2.0.0-alpha.15` (bilingual `root` `id-ID` + `en` `en-US`, local search, strict `ignoreDeadLinks: false`)
- **Package Manager:** `pnpm` (`9.0.6+`) — single root `package.json` & `node_modules`
- **UI & Styling:** Vue 3 `<script setup lang="ts">`, Tailwind CSS v4 (`@tailwindcss/vite` `^4.2.1`), `tw-animate-css`, `reka-ui` (`^2.9.1`), `lucide-vue-next` (`^0.577.0`), `class-variance-authority`, `clsx`, `tailwind-merge`
- **Plugins:** `@davidingplus/vitepress-image-viewer` (`^1.1.5`), `vitepress-mermaid-renderer` (`^1.1.8`)
- **Testing:** Vitest (`^5.1.2`, config at `docs/.vitepress/vitest.config.ts`)
- **Hosting & Edge Routing:** Vercel (single project, Free/Hobby compatible) + Cloudflare DNS (`@` + `*` wildcard) + Cloudflare Worker dynamic host router

---

## 3. Commands

```bash
# Interactive CLI switcher (choose [a] lazy multi-port gateway or [0..6] single field)
pnpm dev
pnpm dev:all      # Binds all ports 5170..5176 and lazy-spawns VitePress servers on demand
pnpm preview:all  # Instant static preview across all ports 5170..5176 from dist/_sites/

# Direct per-field local development servers
pnpm dev:root     # http://localhost:5170  (sites/root)
pnpm dev:net      # http://localhost:5171  (docs — legacy pnpm docs:dev also works)
pnpm dev:sys      # http://localhost:5172  (sites/sys)
pnpm dev:host     # http://localhost:5173  (sites/host)
pnpm dev:data     # http://localhost:5174  (sites/data)
pnpm dev:edit     # http://localhost:5175  (sites/edit)
pnpm dev:fit      # http://localhost:5176  (sites/fit)

# Backward-compatible legacy Oktanetflow commands (unchanged)
pnpm docs:dev
pnpm docs:build
pnpm docs:preview

# Individual & unified production builds
pnpm build:root
pnpm build:net
pnpm build:sys
pnpm build:host
pnpm build:data
pnpm build:edit
pnpm build:fit
pnpm build:all        # Builds all 7 sites sequentially
pnpm build:vercel     # Runs build:all + assembles dist/_sites/{root,net,sys,host,data,edit,fit}

# Automated Vitest verification (i18n parity, subdomain registry, content isolation, unit suites)
pnpm test
```

---

## 4. Project Structure

### 4.1 Repository Layout (`docs/` Preserved + `sites/` Added)

```text
oktanetflow/
├── package.json                          ← Single dependency tree + dev:*/build:*/build:vercel scripts
├── vercel.json                           ← Default fallback rewrite (oktanetflow.vercel.app → /_sites/net/:path*)
├── scripts/
│   ├── switch.mjs                        ← Interactive zero-dep CLI launcher for localhost:5170..5176
│   └── build-vercel.mjs                  ← Builds all 7 targets & assembles dist/_sites/<key>/
├── infra/
│   └── cloudflare/
│       ├── worker.ts                     ← Cloudflare Worker dynamic host router (*.oktaflow.web.id)
│       └── README.md                     ← 2-record Cloudflare DNS + Worker deployment guide
├── docs/                                 ← UNCHANGED Oktanetflow content (net.oktaflow.web.id & fallback)
│   ├── guide/, ecosystem/, infra/, tools/, about/, en/, public/
│   ├── specs/
│   │   └── spec-10-v2-multi-subdomain-migration.md
│   └── .vitepress/
│       ├── config.mts                    ← Calls shared site factory / preserves all net nav & sidebar
│       ├── vitest.config.ts
│       ├── shared/                       ← Single Source of Truth for multi-subdomain architecture
│       │   ├── subdomains.ts             ← SubdomainKey, SUBDOMAINS registry, getSiteUrl(), resolveHost()
│       │   ├── createFieldConfig.ts      ← Shared VitePress + Tailwind v4 + define(__CURRENT_SUBDOMAIN__) factory
│       │   └── contentResolver.ts        ← Generic resolveFieldContent(registry, key, fallback='net')
│       └── theme/                        ← Shared Vue 3 theme consumed by docs/ AND all sites/*
│           ├── index.ts                  ← Mounts SubdomainSwitcher + shared layout slots
│           ├── style.css                 ← Includes @source "../../../../sites/**/*.md" for Tailwind v4
│           ├── components/
│           │   ├── SubdomainSwitcher.vue ← Reka UI navbar & mobile dropdown switcher
│           │   └── WipBanner.vue         ← Bilingual WIP (soon) banner for new branch fields
│           └── features/                 ← Shared UI engines + per-field isolated data registries
└── sites/                                ← 6 new field workspaces sharing docs/.vitepress/theme/
    ├── root/                             ← oktaflow.web.id (Main Portal: index.md, hub/, about/, en/)
    ├── sys/                              ← sys.oktaflow.web.id (guide/, ecosystem/, automation/, tools/, about/, en/)
    ├── host/                             ← host.oktaflow.web.id (guide/, platforms/, incidents/, tools/, about/, en/)
    ├── data/                             ← data.oktaflow.web.id (guide/, pipelines/, tools/, about/, en/)
    ├── edit/                             ← edit.oktaflow.web.id (guide/, motion-lab/, tools/, about/, en/)
    └── fit/                              ← fit.oktaflow.web.id (guide/, programs/, tools/, about/, en/)
```

### 4.2 Context-Adapted Structure for Branch Fields (`WIP / soon` Fallback)

Every branch field mirrors Oktanetflow's familiar 1:1 bilingual layout (`/` Indonesian + `/en/` English, `outline: deep`, `tools/glossary`, `tools/cli-reference` where applicable, `about/project`, `about/support`, `about/changelog` pointer) with context-appropriate section names and `<WipBanner />` + `<Badge type="tip" text="soon" />` fallback pages:

| Field | Indonesian Root Structure | English Mirror (`/en/`) | Context-Adapted Sections |
|---|---|---|---|
| **`root`** | `index.md`, `hub/`, `about/` | `en/index.md`, `en/hub/`, `en/about/` | Portal hero, 4 Engineering Hub cards + 2 Creative cards, CV/Profile overview |
| **`net`** | `docs/**` *(untouched)* | `docs/en/**` *(untouched)* | `guide/`, `ecosystem/`, `infra/`, `tools/`, `about/` |
| **`sys`** | `index.md`, `guide/`, `ecosystem/`, `automation/`, `tools/`, `about/` | `en/...` (1:1 mirror) | `ecosystem/{rhel,ubuntu,debian,ansible}/`, `automation/{playbooks,bash,hardening}/` |
| **`host`** | `index.md`, `guide/`, `platforms/`, `incidents/`, `tools/`, `about/` | `en/...` (1:1 mirror) | `platforms/{proxmox,panel,dns,raid}/`, `incidents/post-mortems/` |
| **`data`** | `index.md`, `guide/`, `pipelines/`, `tools/`, `about/` | `en/...` (1:1 mirror) | `pipelines/{sql,polars-pandas,airflow-dbt}/` *(marked `parked`)* |
| **`edit`** | `index.md`, `guide/`, `motion-lab/`, `tools/`, `about/` | `en/...` (1:1 mirror) | `motion-lab/{diagrams,pacing-color,breakdown}/` *(marked `sandbox`)* |
| **`fit`** | `index.md`, `guide/`, `programs/`, `tools/`, `about/` | `en/...` (1:1 mirror) | `programs/{hypertrophy,splits,nutrition}/` |

---

## 5. Component Sharing vs. Content Isolation Matrix (With Recommendations)

### 5.1 Shared Platform Infrastructure (Zero Isolation — Single Source of Truth)

| Component / Module | Path | Shared Behavior |
|---|---|---|
| **Subdomain Switcher** | `theme/components/SubdomainSwitcher.vue` | Reka UI dropdown in `nav-bar-title-after` (+ mobile menu). Dev jumps to `localhost:517x`; Prod jumps to `https://<sub>.oktaflow.web.id` (or `oktaflow.web.id`). |
| **WIP Fallback Banner** | `theme/components/WipBanner.vue` | Bilingual banner showing field status (`Active Grind`, `Sandbox`, `Parked`), `<Badge type="tip" text="soon" />`, and quick link to `net.oktaflow.web.id`. |
| **Appearance Engine** | `features/appearance/` | 5 theme presets (`classic` default), typography, font scale, Zen Mode. Preferences (`oktanetflow:appearance:v1`) stay global so user styling persists across subdomains. |
| **Study Studio Engine** | `features/study-studio/` | Web Audio Lo-Fi synthesizer (`lofiSynthEngine.ts`), 15m/25m break timer, TTS article reader (`ArticleTtsBar.vue`), `StudyMiniDock.vue`, `StudyStudioLauncher.vue`. |
| **Tour Engine** | `features/tour/` | `TourLauncher.vue`, `TourOverlay.vue`, `TourPopover.vue`, spotlight geometry & planner. |
| **Support & Donations** | `features/support/` | `SupportDonations.vue` & `supportConfig.ts` (shared QRIS `/qris-oktanetflow.png` and creator links across all subdomains). |
| **UI Primitives & Effects** | `components/ui/`, `features/cursor-glow/`, `VlsmCalc.vue` | Tailwind v4 + shadcn-vue buttons/cards/badges, `CursorGlow.vue`, Mermaid renderer, ImageViewer. |

### 5.2 Content-Isolated Modules (User-Requested + Recommended Additions)

Every isolated module resolves data via `resolveFieldContent(map, currentSubdomain)` with **`net` as the mandatory fallback**:

| # | Module | Status | Isolated Content Per Subdomain | Fallback (`net` / Default) |
|---|---|---|---|---|
| 1 | **Companion Sprites, Pets & Quotes** (`features/companion/`) | Requested | Field-specific `COMPANION_PETS`, SVG variants in `CompanionSprite.vue`, and `COMPANION_QUOTES` (e.g., `sys`: Tux/Terminal/Ansible; `host`: Rack/Proxmox/Disk; `data`: Pipeline/Cube/SQL; `edit`: Keyframe/Timeline/Lens; `fit`: Dumbbell/Timer/Shaker; `root`: Compass/Hub). | RJ-45, Mini Router, Data Packet, Core Switch (`net`) |
| 2 | **Lo-Fi Track Catalog** (`features/study-studio/lofi/lofiTracks.ts`) | Requested | Field-themed track titles, tags, and synth mood presets (`sys`: *"Kernel Chill"*; `host`: *"Datacenter Hum"*; `fit`: *"Rest Timer Ambient"*; `edit`: *"Render Queue Lo-Fi"*), powered by the single shared Web Audio synth. | Networking Lo-Fi tracks (`Midnight Packet Drift`, etc.) |
| 3 | **Kamus / Glossary** (`features/learning/data/glossaryTerms.ts`) | Requested | Field-specific plain-language terms & analogies (`sys`: systemd, chmod, SSH key; `host`: ZFS/RAID, KVM, DNS A/CNAME; `data`: ETL vs ELT, Star Schema; `edit`: Keyframe, Bezier, LUT; `fit`: Hypertrophy, RPE, Progressive Overload). | 18+ networking terms (`IPv4`, `VLAN`, `OSPF`, etc.) |
| 4 | **Quick Quiz & CLI Matrix** (`quizBank.ts`, `cliMatrix.ts`) | Requested | Context-specific quick quizzes and multi-tool CLI comparators (`sys`: RHEL vs Debian vs Ubuntu vs Ansible; `host`: Proxmox `qm` vs `zfs` vs `dig`; `data`: SQL vs DuckDB vs Polars vs dbt). | Cisco/MikroTik/Juniper/Ruijie/Linux CLI & network quizzes |
| 5 | **Beginner Roadmap & Track Registry** (`beginnerRoadmap.ts`, `trackRegistry.ts`) | Requested | 5-step starter path (`BeginnerPathCard`) and track completion lists tailored to each field's routes. | Networking 5-step roadmap & Cisco/MikroTik/Infra tracks |
| 6 | **Home Hero FX & Video Catalog** (`features/home-fx/`, `features/videos/`) | Requested | `HomeCliTicker.vue` rotating commands & quick pills (`sys`: `systemctl`, `ansible-playbook`; `fit`: `PPL Split`, `1RM Log`; `root`: hub stats), `HeroNetworkCanvas.vue` node palette/labels, and `videoCatalog.ts`. | Cisco/MikroTik/VLSM ticker & networking videos |
| 7 | **Tour Track Copy & Switcher Step** (`features/tour/data/tourTracks.ts`) | **Recommended** | Isolates welcome title/description per field (preventing `fit` or `sys` from saying *"Welcome to Oktanetflow networking"*!) and adds a tour step spotlighting `SubdomainSwitcher` in the navbar. | Oktanetflow networking welcome & feature tour |
| 8 | **LocalStorage Key Namespacing** (`notesStorage.ts`, `useLabProgress.ts`) | **Recommended** | Keeps `oktanetflow:*` keys untouched when `currentSubdomain === 'net'` (100% backward-compatible with existing users!), while scoping `last-lesson`, `notes`, and `lab-progress` to `oktaflow:<key>:*` on other subdomains so progress never collides. | `oktanetflow:last-lesson:v1`, `oktanetflow:notes:v1`, `oktanetflow:progress:v1` |
| 9 | **Site-Aware Footer & Version Tag** (`createFieldConfig.ts`) | **Recommended** | Replaces hardcoded `"Versi Beta"` / `"Beta Version"` with `"Oktaflow v2.0.0"` + active field indicator + link to changelog, while preserving `net` canonicals. | `"Oktaflow v2.0.0 · net"` |

---

## 6. Dynamic Subdomain Binding (`oktaflow.web.id` Cloudflare + Single Vercel Project)

To avoid creating DNS records or Vercel projects one by one while staying compatible with **Vercel Free/Hobby**:

```text
Browser (https://sys.oktaflow.web.id/guide/intro)
   │
   ▼  Cloudflare Wildcard DNS (*.oktaflow.web.id → Proxied)
Cloudflare Worker (oktaflow-edge-router, bound to *oktaflow.web.id/*)
   │  maps hostname:
   │    oktaflow.web.id        → _sites/root
   │    net.oktaflow.web.id    → _sites/net
   │    sys.oktaflow.web.id    → _sites/sys
   │    host/data/edit/fit     → _sites/<key>
   │    <unknown>.oktaflow.web.id → _sites/net (fallback)
   ▼
Single Vercel Project (oktanetflow.vercel.app)
   ├── dist/_sites/root/
   ├── dist/_sites/net/     ← Also served at oktaflow.vercel.app/* via vercel.json fallback!
   ├── dist/_sites/sys/
   ├── dist/_sites/host/
   ├── dist/_sites/data/
   ├── dist/_sites/edit/
   └── dist/_sites/fit/
```

1. **Cloudflare DNS (2 records total, one-time):**
   - `CNAME` `@` (`oktaflow.web.id`) → `oktanetflow.vercel.app` (Proxied)
   - `CNAME` `*` (`*.oktaflow.web.id`) → `oktanetflow.vercel.app` (Proxied, SSL mode: **Full (strict)**)
2. **Cloudflare Worker (`infra/cloudflare/worker.ts`):**
   - Bound to routes `oktaflow.web.id/*` and `*.oktaflow.web.id/*`.
   - Extracts subdomain prefix from `url.hostname`, resolves `<siteKey>` (with `'net'` fallback for unknown subdomains), and fetches `https://oktanetflow.vercel.app/_sites/${siteKey}${url.pathname}${url.search}` cleanly.
   - Because every VitePress site builds with `base: '/'`, assets (`/assets/*`, `/oktanetflow.png`) and `cleanUrls` resolve seamlessly under the visitor's subdomain without exposing `/_sites/*` in the address bar.
3. **Previous Domain Fallback (`vercel.json`):**
   - Requests directly hitting `oktanetflow.vercel.app/:path*` (excluding `/_sites/:path*`) rewrite internally to `/_sites/net/:path*`, keeping every existing Oktanetflow link and `.sh` curl command (`https://oktanetflow.vercel.app/infra/...`) working seamlessly.
4. *(Note for future Vercel Pro upgrade)*: If upgraded to Vercel Pro later, `*.oktaflow.web.id` can be attached directly in Vercel Domains and the Cloudflare Worker can be retired in favor of `vercel.json` host-header rewrites.

---

## 7. Code Style & Architectural Patterns

### 7.1 Subdomain Registry (`docs/.vitepress/shared/subdomains.ts`)

```ts
export type SubdomainKey = "root" | "net" | "sys" | "host" | "data" | "edit" | "fit";

export interface SubdomainMeta {
  key: SubdomainKey;
  label: string;
  subdomain: string;
  port: number;
  zone: "portal" | "engineering" | "creative";
  status: "active" | "sandbox" | "parked";
  title: { id: string; en: string };
  description: { id: string; en: string };
}

export const DEFAULT_FALLBACK_SITE: SubdomainKey = "net";
export const BASE_DOMAIN =
  (typeof process !== "undefined" && process.env.VITE_BASE_DOMAIN) ||
  "oktaflow.web.id";

export function resolveSiteFromHost(hostname: string): SubdomainKey {
  const clean = hostname.toLowerCase().split(":")[0];
  if (clean === BASE_DOMAIN || clean === `www.${BASE_DOMAIN}`) return "root";
  if (clean.endsWith(`.${BASE_DOMAIN}`)) {
    const sub = clean.slice(0, -(BASE_DOMAIN.length + 1)) as SubdomainKey;
    return sub in SUBDOMAINS ? sub : DEFAULT_FALLBACK_SITE;
  }
  return DEFAULT_FALLBACK_SITE; // oktaflow legacy / oktaflow.vercel.app fallback
}
```

### 7.2 Content Resolver Pattern (`docs/.vitepress/shared/contentResolver.ts`)

```ts
import { DEFAULT_FALLBACK_SITE, type SubdomainKey } from "./subdomains";

export function resolveFieldContent<T>(
  registry: Partial<Record<SubdomainKey, T>> & { net: T },
  site: SubdomainKey
): T {
  return registry[site] ?? registry[DEFAULT_FALLBACK_SITE];
}
```

### 7.3 Subdomain Context Detection in Vue Components

```ts
declare const __CURRENT_SUBDOMAIN__: SubdomainKey | undefined;

export function useCurrentSubdomain(): SubdomainKey {
  return typeof __CURRENT_SUBDOMAIN__ !== "undefined"
    ? __CURRENT_SUBDOMAIN__
    : "net";
}
```

---

## 8. Testing Strategy

- **Unit Tests (`pnpm test` via `vitest`):**
  1. `subdomains.spec.ts`: Verifies all 7 keys, unique ports (`5170`–`5176`), `getSiteUrl()` dev vs prod URLs (`oktaflow.web.id`, `net.oktaflow.web.id`, etc.), and `resolveSiteFromHost()` fallback behavior (`oktanetflow.vercel.app` → `net`, `unknown.oktaflow.web.id` → `net`, `oktaflow.web.id` → `root`).
  2. `contentIsolation.spec.ts`: Verifies every isolated data registry (`companionPets`, `companionQuotes`, `lofiTracks`, `glossaryTerms`, `quizBank`, `cliMatrix`, `beginnerRoadmap`, `videoCatalog`, `tourTracks`) resolves non-empty data for all 7 keys with `'net'` fallback, and verifies storage key namespacing (`net` keeps `oktanetflow:*`).
  3. `i18nParity.spec.ts`: Extended to validate 1:1 Indonesian/English Markdown parity, `outline: deep` frontmatter, valid `<Badge ... />` syntax, and zero broken public assets across **both** `docs/` (`net`) and every `sites/*` directory.
- **Build & Dead-Link Verification (`pnpm build:vercel`):**
  - Every site builds cleanly with VitePress SSR + `ignoreDeadLinks: false` and outputs into `dist/_sites/<key>/`.
- **Browser QA:**
  - Verify `SubdomainSwitcher` dropdown switches cleanly in local dev (`localhost:5170`–`5176`) and renders mobile menu cleanly (`375x812`).
  - Verify `net` pages match existing Oktanetflow layout/content identically, and `sys`/`host`/`data`/`edit`/`fit` render field-specific sprites, Lo-Fi tracks, Kamus, and `<WipBanner />` with zero hydration/console errors.

---

## 9. Boundaries

- **Always Do:**
  - Use `pnpm` exclusively (`pnpm test`, `pnpm build:vercel`, `pnpm dev:*`). Never use `npm` or `yarn`.
  - Keep all existing files inside `docs/{guide,ecosystem,infra,tools,about,en,public}/` untouched in content and URL structure.
  - Maintain 1:1 `id`/`en` parity, `outline: deep` frontmatter, kebab-case English filenames, and 2-space indentation in `.vue`/`.ts` files.
  - Guard all browser globals (`window`, `document`, `localStorage`) inside `onMounted` / event handlers for VitePress SSR safety.
- **Ask First:**
  - Adding any new npm dependencies to `package.json` (the current architecture requires **zero** new runtime dependencies).
  - Updating `AGENTS.md` to document the new `sites/` and `scripts/` directories alongside `docs/`.
  - Modifying existing `docs/public/infra/**/*.sh` script headers (recommended to leave `oktanetflow.vercel.app` fallback intact).
- **Never Do:**
  - Break `oktanetflow.vercel.app` backward compatibility or delete/rename existing `docs/` labs.
  - Commit Cloudflare API tokens, Vercel tokens, or `.env` secrets.
  - Enable `ignoreDeadLinks: true` on any site config.

---

## 10. Success Criteria

- [x] `pnpm docs:build` and `pnpm build:vercel` succeed with exit code `0`, producing `dist/_sites/{root,net,sys,host,data,edit,fit}/` with zero dead links.
- [x] `pnpm test` passes 100% of existing tests plus new `subdomains.spec.ts`, `contentIsolation.spec.ts`, and multi-site `i18nParity.spec.ts`.
- [x] `docs/` (`net`) renders identically to pre-migration Oktanetflow (except `beta` → `v2.0.0` footer + `SubdomainSwitcher` in navbar + updated `changelog.md`).
- [x] Switching via `SubdomainSwitcher` dropdown navigates between `localhost:5170..5176` in dev and `https://[<sub>.]oktaflow.web.id` in prod.
- [x] Companion sprites, Lo-Fi track names, Kamus/Glossary, Quick Quiz, CLI Matrix, Home Ticker, Videos, and Tour welcome copy dynamically isolate per field and fall back to `'net'` when omitted.
- [x] `sites/{root,sys,host,data,edit,fit}/` each have complete bilingual `id` + `/en/` skeletons with `<WipBanner />` fallback (`soon`).
- [x] `infra/cloudflare/worker.ts` and `vercel.json` implement dynamic `*.oktaflow.web.id` routing and `oktanetflow.vercel.app` → `net` fallback.
- [x] `docs/about/changelog.md` & `docs/en/about/changelog.md` record `v1.0.0-beta` → `v2.0.0` migration details.

---

## 11. Migration v2 Implementation Plan & Sprint Breakdown

### Sprint 1 — Core Subdomain Registry, Shared Factory & Switcher UI
- [ ] **Task 1.1:** Create `docs/.vitepress/shared/subdomains.ts`, `contentResolver.ts`, and `createFieldConfig.ts` (injecting `__CURRENT_SUBDOMAIN__`, Tailwind v4 `@source`, shared search/footer `"Oktaflow v2.0.0"`).
  - *Acceptance:* Unit tests validate `SUBDOMAINS`, ports `5170`–`5176`, and host fallback (`oktanetflow.vercel.app` → `net`, `oktaflow.web.id` → `root`).
  - *Verify:* `pnpm test` (`subdomains.spec.ts`).
  - *Files:* `docs/.vitepress/shared/{subdomains,contentResolver,createFieldConfig}.ts`, `docs/.vitepress/theme/__tests__/subdomains.spec.ts`.
- [ ] **Task 1.2:** Update `docs/.vitepress/config.mts` to keep all `net` nav/sidebar untouched while adopting `v2.0.0` footer (`"Versi Beta"` / `"Beta Version"` → `"Oktaflow v2.0.0"`) and `__CURRENT_SUBDOMAIN__: "net"`.
  - *Acceptance:* `pnpm docs:build` passes with zero dead links; footer displays `Oktaflow v2.0.0`.
  - *Verify:* `pnpm docs:build`.
  - *Files:* `docs/.vitepress/config.mts`.
- [ ] **Task 1.3:** Build `SubdomainSwitcher.vue` (Reka UI dropdown) and `WipBanner.vue`, update `docs/.vitepress/theme/index.ts` and `style.css` (`@source` for `sites/**/*.md`).
  - *Acceptance:* Switcher renders in navbar & mobile menu, highlights active field, and routes dev/prod URLs cleanly.
  - *Verify:* `pnpm docs:dev` + `pnpm docs:build`.
  - *Files:* `docs/.vitepress/theme/components/{SubdomainSwitcher,WipBanner}.vue`, `docs/.vitepress/theme/{index.ts,style.css}`.

### Sprint 2 — Content-Based Feature Isolation & Storage Namespacing
- [ ] **Task 2.1:** Isolate `companion/` (`companionPets.ts`, `companionQuotes.ts`, `CompanionSprite.vue` field SVG variants) keyed by `SubdomainKey` with `net` fallback.
  - *Acceptance:* Each field displays its domain-appropriate sprites & quotes; `net` keeps RJ-45/Router/Packet/Switch unchanged.
  - *Verify:* `pnpm test` (`companionPhysics.spec.ts`, `contentIsolation.spec.ts`).
  - *Files:* `docs/.vitepress/theme/features/companion/**`.
- [ ] **Task 2.2:** Isolate `study-studio/lofi/lofiTracks.ts` and `home-fx/` (`HomeCliTicker.vue`, `HeroNetworkCanvas.vue`) + `videos/data/videoCatalog.ts` per `SubdomainKey`.
  - *Acceptance:* Shared synth plays field-specific Lo-Fi playlists; home hero ticker/videos match active field; `net` remains unchanged.
  - *Verify:* `pnpm test`.
  - *Files:* `docs/.vitepress/theme/features/{study-studio/lofi/lofiTracks.ts,home-fx/**,videos/data/videoCatalog.ts}`.
- [ ] **Task 2.3:** Isolate `learning/data/` (`glossaryTerms.ts`, `quizBank.ts`, `cliMatrix.ts`, `beginnerRoadmap.ts`, `trackRegistry.ts`), `tour/data/tourTracks.ts`, and namespace `localStorage` keys (`net` retains `oktanetflow:*`).
  - *Acceptance:* Kamus, quizzes, CLI tool, roadmap, and tour reflect active subdomain; `net` data & user storage remain 100% compatible.
  - *Verify:* `pnpm test`.
  - *Files:* `docs/.vitepress/theme/features/learning/**`, `docs/.vitepress/theme/features/tour/**`.

### Sprint 3 — Field Workspaces (`sites/*`), WIP Fallbacks & Changelog v2
- [ ] **Task 3.1:** Scaffold `sites/root/` (`oktaflow.web.id` Main Portal) with ID/EN landing pages, Engineering/Creative Hub cards, and theme re-export.
  - *Acceptance:* `pnpm build:root` passes with `ignoreDeadLinks: false` and 1:1 ID/EN parity.
  - *Verify:* `pnpm build:root` & `pnpm test`.
  - *Files:* `sites/root/**`.
- [ ] **Task 3.2:** Scaffold `sites/{sys,host,data,edit,fit}/` mirroring Oktanetflow's structure with context-adapted sections, `tools/{glossary,cli-reference}`, `about/`, `/en/` mirrors, and `<WipBanner />` `(soon)` fallbacks.
  - *Acceptance:* All 5 branch sites build cleanly and pass multi-site `i18nParity.spec.ts`.
  - *Verify:* `pnpm build:all` & `pnpm test`.
  - *Files:* `sites/{sys,host,data,edit,fit}/**`, `docs/.vitepress/theme/__tests__/i18nParity.spec.ts`.
- [ ] **Task 3.3:** Update `docs/about/changelog.md` & `docs/en/about/changelog.md` (documenting Fase 7: `v1.0.0-beta` → `v2.0.0` Multi-Subdomain Migration) and update `docs/specs/README.md`.
  - *Acceptance:* Bilingual changelogs accurately reflect `v2.0.0` architecture, subdomain map, and branch tracking.
  - *Verify:* `pnpm test` & `pnpm docs:build`.
  - *Files:* `docs/about/changelog.md`, `docs/en/about/changelog.md`, `docs/specs/README.md`.

### Sprint 4 — Single-Vercel Assembly, Cloudflare Dynamic Binding & QA
- [ ] **Task 4.1:** Add `scripts/switch.mjs`, `scripts/build-vercel.mjs`, `package.json` scripts, and `vercel.json` (`oktanetflow.vercel.app` → `/_sites/net/:path*` fallback).
  - *Acceptance:* `pnpm build:vercel` produces `dist/_sites/{root,net,sys,host,data,edit,fit}/` with static assets intact.
  - *Verify:* `pnpm build:vercel`.
  - *Files:* `scripts/{switch,build-vercel}.mjs`, `package.json`, `vercel.json`.
- [ ] **Task 4.2:** Add `infra/cloudflare/worker.ts` and `infra/cloudflare/README.md` documenting 2-record wildcard DNS (`@` + `*`) and Worker deployment.
  - *Acceptance:* Worker maps `oktaflow.web.id` → `root`, `<sub>.oktaflow.web.id` → `<sub>`, and unknown subdomains → `net`.
  - *Verify:* Worker unit test / script syntax validation + `pnpm test`.
  - *Files:* `infra/cloudflare/{worker.ts,README.md}`, `docs/.vitepress/theme/__tests__/subdomains.spec.ts`.
- [ ] **Task 4.3:** End-to-end verification (`pnpm test`, `pnpm build:vercel`, local dev check across ports `5170`–`5176` desktop & mobile).
  - *Acceptance:* All Vitest tests pass, unified build passes, zero runtime/hydration errors.
  - *Verify:* `pnpm test && pnpm build:vercel`.

---

## 12. Decisions Resolved Before Implementation

1. **AGENTS.md Update:** Approved — update `AGENTS.md` to officially include `sites/`, `scripts/`, `infra/cloudflare/`, `vercel.json`, and `docs/.vitepress/shared/`.
2. **Legacy `.sh` Curl URLs & Previous Logic:** Approved — keep `https://oktanetflow.vercel.app/...` automation scripts & previous logic intact (served via `net` fallback) while isolating content packs for new subdomain fields.
