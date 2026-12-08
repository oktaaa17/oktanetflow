# SPEC-11: Active Grind Content (`net` Junos, `sys`, `host`, `fit`) & Field Isolation Polish

> **Status:** Completed & Verified (`pnpm test` + `pnpm build:vercel` across all 7 sites)  
> **Branch:** `feature/spec-11-active-grind` (branched from `origin/main` at `1058bb5`)  
> **Scope:** Field-specific Hero canvas visuals (`HeroNetworkCanvas.vue`), cross-subdomain `TrackProgressSummary` / `LabProgressBanner` support (`trackRegistry.ts`), JNCIA-Junos lab expansion (`docs/ecosystem/juniper/`), Active Grind modules for `sites/sys/`, `sites/host/`, and `sites/fit/`, and bilingual `changelog.md` sync (including PR #96 & `wrangler.toml`).

---

## 1. Objective

### Problem Statement
With `SPEC-10` merged to `main` (`PR #96`, `1058bb5`), the Oktaflow v2.0.0 multi-subdomain infrastructure (`oktaflow.web.id`) is live across all 7 targets. However, two gaps remain for the **Active Grind (Sekarang – Q1 2027)** phase:
1. **Field Isolation Gaps in Visuals & Progress Tracking:**
   - `HeroNetworkCanvas.vue` still renders the networking packet topology graph on every subdomain (`sys`, `host`, `fit`, `edit`, `data`, `root`).
   - `trackRegistry.ts` only registers `net` tracks (`cisco`, `mikrotik`, `juniper`, `ruijie`, `linux`, `vm`, `server`, `software`), so `TrackProgressSummary` and `LabProgressBanner` do not track completion on `sys`, `host`, or `fit`.
2. **Active Grind Starter Content Gaps:**
   - `net` (`docs/ecosystem/juniper/`) currently has only 1 placeholder lab (`lab-01-basic-vlan-trunking.md` marked `soon`) despite JNCIA-Junos (1 Jan 2027) being a primary active target.
   - `sites/sys/`, `sites/host/`, and `sites/fit/` currently only have single-page WIP overview stubs without structured `lab-NN-{slug}.md` guides.

### Goal
1. **Field-Specific Hero Canvas (`HeroNetworkCanvas.vue`):** Tailor canvas visual motifs & motion patterns per `SubdomainKey` while preserving `net`'s exact networking packet graph and `prefers-reduced-motion` safety.
2. **Cross-Subdomain Lab Progress Tracking (`trackRegistry.ts`):** Extend `trackRegistry.ts` with isolated tracks for `sys`, `host`, and `fit` so `<TrackProgressSummary />` and `<LabProgressBanner />` work natively on every Active Grind subdomain.
3. **Active Grind UGC Structure & Templates (`id` + `en`):**
   - Author-first **UGC-ready structure & structured templates** (`outline: deep`, `<Badge type="tip" text="soon" />`, `<WipBanner />`, clean section scaffolds matching `docs/templates/lab-template.md`) so real field notes can be filled in directly without bloated boilerplate:
   - **`net` (JNCIA-Junos):** Keep `vlan/lab-01` intact and populate 3 JNCIA-Junos UGC lab templates (`routers/lab-01-junos-static-routing`, `routers/lab-02-junos-ospf-single-area`, `security/lab-01-junos-firewall-filters`).
   - **`sys` (Sysadmin & Automation):** Populate 4 UGC templates across `ecosystem/` & `automation/` (`systemd-journald-ops`, `ssh-ed25519-hardening`, `ansible-inventory-and-ping`, `ansible-server-baseline-playbook`).
   - **`host` (Hosting & Server Ops):** Populate 3 UGC templates across `platforms/` & `incidents/` (`proxmox-zfs-mirror-pool`, `cloudflare-wildcard-dns-worker`, `postmortem-disk-io-and-dns-outage`).
   - **`fit` (Gym & Hypertrophy Log):** Populate 3 UGC templates under `programs/` (`ppl-and-upper-lower-splits`, `progressive-overload-log-template`, `hypertrophy-nutrition-and-meal-prep`).
   - **Active Grind Sprint Highlight:** Surface the **Now – Q1 2027 Active Grind** focus details prominently on `sites/root/hub/index.md` (`en/` mirror) and field overviews.
4. **Changelog Sync:** Record `PR #96` (`1058bb5`), `wrangler.toml` (`2ab2730`), and `SPEC-11` in `docs/about/changelog.md` and `docs/en/about/changelog.md`.

---

## 2. Tech Stack

- **Static Site Generator:** VitePress `2.0.0-alpha.15` (`ignoreDeadLinks: false`, strict 1:1 `id`/`en` parity)
- **UI & Graphics:** Vue 3 `<script setup lang="ts">`, HTML5 `<canvas>` 2D, Tailwind CSS v4, Mermaid (`vitepress-mermaid-renderer`)
- **Testing:** Vitest (`pnpm test`), `i18nParity.spec.ts`, unified 7-site build (`pnpm build:vercel`)

---

## 3. Commands

```bash
# Multi-subdomain local dev gateway (all ports 5170..5176)
pnpm dev:all

# Targeted single-field dev servers
pnpm dev:net      # http://localhost:5171 (JNCIA-Junos work)
pnpm dev:sys      # http://localhost:5172
pnpm dev:host     # http://localhost:5173
pnpm dev:fit      # http://localhost:5176

# Run unit tests & multi-site i18n parity
pnpm test

# Full 7-site production build + dead-link check
pnpm build:vercel
```

---

## 4. Project Structure

```text
docs/
├── ecosystem/juniper/                    ← JNCIA-Junos ID guides (lab-01..02 + security lab)
├── en/ecosystem/juniper/                 ← 1:1 EN mirror
├── .vitepress/
│   ├── config.mts                        ← Register new Juniper labs in ID & EN sidebars
│   └── theme/features/
│       ├── home-fx/
│       │   ├── utils/topologyGraph.ts    ← Add HeroMotifId + field-specific graph/wave configs
│       │   └── components/HeroNetworkCanvas.vue
│       └── learning/
│           ├── data/trackRegistry.ts     ← Add sys, host, fit tracks per SubdomainKey
│           └── composables/useLabProgress.ts
sites/
├── sys/                                  ← 4 bilingual labs + TrackProgressSummary + config.mts
├── host/                                 ← 3 bilingual guides + TrackProgressSummary + config.mts
└── fit/                                  ← 3 bilingual guides + TrackProgressSummary + config.mts
```

---

## 5. Code Style & Architectural Patterns

### 5.1 Field-Aware Hero Canvas Motifs (`topologyGraph.ts` + `HeroNetworkCanvas.vue`)

```ts
export type HeroMotifId =
  | "network-mesh"
  | "portal-constellation"
  | "sys-matrix"
  | "host-cluster"
  | "data-pipeline"
  | "edit-waveform"
  | "fit-pulse";

export function resolveHeroMotif(site: SubdomainKey): HeroMotifId {
  const map: Record<SubdomainKey, HeroMotifId> = {
    net: "network-mesh",
    root: "portal-constellation",
    sys: "sys-matrix",
    host: "host-cluster",
    data: "data-pipeline",
    edit: "edit-waveform",
    fit: "fit-pulse",
  };
  return map[site] ?? "network-mesh";
}
```

### 5.2 Multi-Subdomain Track Registry (`trackRegistry.ts`)

Each subdomain registers its own tracks while `net` keeps all 8 original tracks unchanged (`cisco`, `mikrotik`, `juniper`, `ruijie`, `linux`, `vm`, `server`, `software`):
- `sys`: `sys-ecosystem` (2 labs), `sys-automation` (2 labs)
- `host`: `host-platforms` (2 labs), `host-incidents` (1 lab)
- `fit`: `fit-programs` (3 guides)

---

## 6. Testing Strategy

- **Vitest (`pnpm test`):**
  1. `heroMotion.spec.ts`: Verify `resolveHeroMotif()` maps all 7 `SubdomainKey` values cleanly and pure stepping math remains bounded.
  2. `labProgress.spec.ts` & `contentIsolation.spec.ts`: Verify `getLearningTracks(site)` returns `net` (8 tracks), `sys` (2 tracks), `host` (2 tracks), and `fit` (1 track) with valid route prefixes.
  3. `i18nParity.spec.ts`: Verify 1:1 ID/EN parity across `docs/` (including new Juniper labs) and `sites/{sys,host,fit}/` (including all new guides).
- **Build & Browser QA:**
  - `pnpm build:vercel` passes across all 7 sites with `ignoreDeadLinks: false`.
  - Browser check across `net` (`/ecosystem/juniper/`), `sys`, `host`, and `fit` confirming field-specific hero visuals, `TrackProgressSummary`, `LabProgressBanner`, and Mermaid diagrams render with `0` console errors.

---

## 7. Boundaries

- **Always Do:**
  - Use `pnpm` exclusively (`pnpm test`, `pnpm build:vercel`).
  - Maintain 1:1 ID/EN parity, `outline: deep` frontmatter, kebab-case English filenames, and sequential `lab-NN-` numbering.
  - Register every new `.md` route in the corresponding `.vitepress/config.mts` (`nav` / `sidebar`) and `trackRegistry.ts`.
- **Ask First:**
  - Adding any new dependencies to `package.json`.
  - Modifying existing non-Juniper `docs/` guides or automation `.sh` scripts.
- **Never Do:**
  - Break existing `docs/` routes, `oktanetflow.vercel.app` fallback, or `ignoreDeadLinks: false`.
  - Introduce SSR-unsafe globals (`window`, `document`, `localStorage`) at module top level.

---

## 8. Success Criteria

- [x] `HeroNetworkCanvas.vue` renders distinct, reduced-motion-safe field visuals per subdomain while `net` remains unchanged.
- [x] `TrackProgressSummary` and `LabProgressBanner` track completion accurately on `net`, `sys`, `host`, and `fit` with isolated `localStorage` keys.
- [x] `docs/ecosystem/juniper/` & `docs/en/ecosystem/juniper/` provide 4 bilingual JNCIA-Junos UGC lab templates (VLAN/ELS, Static Routing, OSPF Area 0, Firewall Filters) registered in `config.mts` & `trackRegistry.ts`.
- [x] `sites/sys/`, `sites/host/`, and `sites/fit/` each contain structured bilingual Active Grind UGC templates registered in their sidebars & track registries.
- [x] `docs/about/changelog.md` & `docs/en/about/changelog.md` include `PR #96` (`1058bb5`), `wrangler.toml` (`2ab2730`), and `SPEC-11`.
- [x] `pnpm test` and `pnpm build:vercel` pass 100% with exit code `0`.

---

## 9. Sprint Implementation Plan & Task Breakdown

### Sprint 11A — Field Isolation Polish (Hero Visuals + Cross-Site Lab Progress)
- [ ] **Task 11.1:** Extend `topologyGraph.ts` & `HeroNetworkCanvas.vue` with `HeroMotifId` and field-specific canvas renderers (`net`, `root`, `sys`, `host`, `data`, `edit`, `fit`), plus unit tests in `heroMotion.spec.ts`.
  - *Verify:* `pnpm test` (`heroMotion.spec.ts`).
  - *Files:* `docs/.vitepress/theme/features/home-fx/**`.
- [ ] **Task 11.2:** Extend `trackRegistry.ts`, `useLabProgress.ts`, and `TrackProgressSummary.vue` for `sys`, `host`, and `fit` tracks, plus unit tests in `labProgress.spec.ts` & `contentIsolation.spec.ts`.
  - *Verify:* `pnpm test`.
  - *Files:* `docs/.vitepress/theme/features/learning/**`, `docs/.vitepress/theme/__tests__/contentIsolation.spec.ts`.

### Sprint 11B — JNCIA-Junos Track on `net` (`docs/ecosystem/juniper/`)
- [ ] **Task 11.3:** Author 4 bilingual JNCIA-Junos labs (`vlan/lab-01`, `routers/lab-01`, `routers/lab-02`, `security/lab-01`) with Junos CLI configs & Mermaid diagrams, update `juniper/index.md` & `en/ecosystem/juniper/index.md`, and register in `docs/.vitepress/config.mts` + `trackRegistry.ts`.
  - *Verify:* `pnpm test` & `pnpm docs:build`.
  - *Files:* `docs/ecosystem/juniper/**`, `docs/en/ecosystem/juniper/**`, `docs/.vitepress/config.mts`.

### Sprint 11C — Active Grind Content on `sys`, `host`, `fit` & Changelog Sync
- [ ] **Task 11.4:** Author 4 bilingual `sys` labs (`ecosystem/lab-01..02`, `automation/lab-01..02`) and update `sites/sys/.vitepress/config.mts` + overview pages with `<TrackProgressSummary />`.
  - *Verify:* `pnpm build:sys` & `pnpm test`.
  - *Files:* `sites/sys/**`.
- [ ] **Task 11.5:** Author 3 bilingual `host` guides (`platforms/lab-01..02`, `incidents/lab-01`) and 3 bilingual `fit` guides (`programs/lab-01..03`), updating `sites/host` and `sites/fit` configs & overview pages with `<TrackProgressSummary />`.
  - *Verify:* `pnpm build:host`, `pnpm build:fit`, `pnpm test`.
  - *Files:* `sites/host/**`, `sites/fit/**`.
- [ ] **Task 11.6:** Update `docs/about/changelog.md` & `docs/en/about/changelog.md` (recording `PR #96`, `wrangler.toml`, and `SPEC-11`), update `docs/specs/README.md`, and run final `pnpm test && pnpm build:vercel` + browser verification.
  - *Verify:* `pnpm test && pnpm build:vercel`.
  - *Files:* `docs/about/changelog.md`, `docs/en/about/changelog.md`, `docs/specs/README.md`, `docs/specs/spec-11-active-grind-and-field-isolation.md`.
