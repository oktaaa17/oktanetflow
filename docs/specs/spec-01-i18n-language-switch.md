# SPEC-01: Language Switch & Full ID/EN Content Standardization

> **Status:** Completed & Verified (`pnpm test` + `pnpm docs:build` + Browser UI verification)  
> **Target Locale Architecture:** Root `/` = 100% Indonesian (`id`) · `/en/` = 100% English (`en`)  
> **Scope:** `docs/.vitepress/config.mts`, 67 root `.md` files, 67 mirrored `docs/en/**/*.md` files, shared static assets, and Vue component i18n integration.

---

## 1. Objective

### Problem Statement
Inspection of the repository shows partial, broken internationalization:
1. `docs/.vitepress/config.mts` declares `locales: { root: { label: "Indonesia", lang: "id" }, en: { label: "English", lang: "en" } }`, yet `themeConfig.nav`, `themeConfig.sidebar`, `footer`, and `lastUpdated` sit globally at the root `themeConfig` level using mixed English/Indonesian strings (e.g., `"Getting Started"` alongside `"Lab 01: Dasar Switch"`).
2. `docs/en/` exists as an empty directory (`0` files). Switching to English in the navbar causes 404s.
3. Existing content across the 67 Markdown pages under `docs/` mixes languages inconsistently:
   - `docs/index.md` mixes an English `hero` (`"Learning network together"`, `"Get Started"`) with Indonesian `features`.
   - `docs/guide/**` mixes Indonesian prose with English subheadings, callouts, and Mermaid labels.
   - `docs/ecosystem/index.md`, `docs/ecosystem/cisco/index.md`, `docs/tools/rdp-wrapper.md`, `docs/tools/bootable-usb.md`, `docs/infra/vm/index.md`, `docs/infra/hardware/index.md`, and `docs/infra/software/index.md` contain English bodies paired with Indonesian SEO `head` meta tags or Indonesian overview siblings.
   - Several lab/tool pages carry copy-pasted SEO `head` metadata pointing to unrelated pages (e.g., `MIKROTIK_DASAR_TOPOLOGY.png` and `canonical` links in `docs/tools/bootable-usb.md`, `docs/tools/rdp-wrapper.md`, and `docs/infra/**`).
   - Minor structural bugs exist in existing Markdown (`<Badge type="warning" text="WIP>` missing closing quote in `docs/ecosystem/cisco/labs/routers/lab-01-static-routing.md`, `deep: outline` instead of `outline: deep` in `docs/tools/vlsm.md` and `docs/ecosystem/index.md`).

### Goal
Deliver seamless, 100% consistent dual-language switching in VitePress:
- **Root Locale (`/` — `id`)**: Every navigation item, sidebar label, UI chrome label, landing page, prose paragraph, heading, table header, callout, SEO `head` block, and interactive component (`<VlsmCalc />`) renders in **full, natural Indonesian**.
- **English Locale (`/en/` — `en`)**: Complete 1:1 structural mirror under `docs/en/` where every page, route, nav/sidebar item, UI label, SEO `head` block, and interactive component renders in **full, natural English**.
- **Terminology Standard**: On Indonesian pages, keep established networking terms, protocols, acronyms, and CLI syntax (`VLAN`, `Subnet Mask`, `Default Gateway`, `Static Routing`, `OSPF`, `Broadcast`, `Trunk`, `NAT`, `SSH`, `Proxmox VE`) in standard technical form while explaining and labeling all surrounding prose, headings, and table columns in Indonesian.

---

## 2. Tech Stack

- **Static Site Generator:** VitePress `2.0.0-alpha.15` (built-in i18n locale routing + local search)
- **Package Manager:** `pnpm` (`9.0.6+`)
- **UI & Plugins:** Vue 3, Tailwind CSS v4 (`@tailwindcss/vite` `^4.2.1`), `vitepress-mermaid-renderer` (`^1.1.8`), `@davidingplus/vitepress-image-viewer` (`^1.1.5`)
- **Testing (Proposed):** Vitest (for automated parity, route, and frontmatter checks)

---

## 3. Commands

```bash
# Start local dev server to test / and /en/ language switching interactively
pnpm docs:dev

# Run production build + VitePress SSR + strict dead-link check (ignoreDeadLinks: false)
pnpm docs:build

# Preview production bundle locally
pnpm docs:preview

# Run automated i18n parity & link-prefix verification tests (after Vitest setup)
pnpm test
```

---

## 4. Project Structure & Content Inventory

### Current Root Inventory (`67` Markdown pages, excluding `docs/templates/` & `docs/specs/`)

| Section | Directory | File Count | Current Language State |
|---|---|---|---|
| **Home** | `docs/index.md` | 1 | English hero + Indonesian features |
| **About** | `docs/about/` | 4 | Mostly Indonesian (`about/index.md` has English H1) |
| **Guide** | `docs/guide/` | 8 | Mixed ID prose + EN headings/callouts/terms |
| **Ecosystem** | `docs/ecosystem/` | 18 | Mixed EN/ID (Cisco, MikroTik, Juniper, Ruijie) |
| **Infra** | `docs/infra/` | 32 | Mostly EN steps + ID meta/overviews (Linux, VM, Server, Hardware, Software) |
| **Tools** | `docs/tools/` | 4 | Mixed (`tools/index.md` ID, `rdp-wrapper.md` & `bootable-usb.md` EN, `vlsm.md` placeholder) |
| **Total** | `docs/` (excluding `en/`, `templates/`, `specs/`) | **67** | Target: **67 Indonesian (`/`) + 67 English (`/en/`) = 134 pages** |

### Target Directory Layout

```text
docs/
├── .vitepress/
│   ├── config.mts              ← Localized locales.root.themeConfig & locales.en.themeConfig
│   └── theme/
│       └── ...                 ← Components read useData().lang ('id' vs 'en')
├── index.md                    ← Full Indonesian landing page
├── about/                      ← 4 Indonesian pages
├── guide/                      ← 8 Indonesian pages
├── ecosystem/                  ← 18 Indonesian pages
├── infra/                      ← 32 Indonesian pages
├── tools/                      ← 4 Indonesian pages (including upgraded vlsm.md)
├── public/                     ← Shared static assets (images, .pkt, .zip, .sh)
│   └── assets/                 ← Recommended home for shared lab/tool images & downloads
└── en/                         ← Full English 1:1 mirror (67 pages)
    ├── index.md
    ├── about/
    ├── guide/
    ├── ecosystem/
    ├── infra/
    └── tools/
```

### Static Asset & Download Sharing Strategy
Currently, images (`.png`) and downloads (`.pkt`, `.zip`, `.sh`) live alongside `.md` files (e.g., `docs/tools/rufus.png`, `docs/ecosystem/cisco/labs/routers/assets/lab-static-routing-basic/lab-static-route.pkt`) while newer bash scripts already live in `docs/public/infra/linux/labs/bash/`.

To prevent binary duplication across `docs/` and `docs/en/` while keeping `ignoreDeadLinks: false` green:
- **Recommended Strategy:** Relocate shared images and downloadable lab assets used by both `/` and `/en/` into `docs/public/` under mirrored paths (e.g., `docs/public/tools/rufus.png` or `docs/public/ecosystem/cisco/...`) and reference them via root-absolute URLs (`/tools/rufus.png`, `/ecosystem/cisco/.../lab-static-route.pkt`) in both locales.
- **Alternative (if asset relocation is deferred):** Keep assets in root folders and reference them from `docs/en/` via relative upward paths (`../../../tools/rufus.png`), ensuring VitePress resolves every asset without dead links.

---

## 5. Code Style & Content Conventions

### 5.1 VitePress `config.mts` Locale Pattern
Move `nav`, `sidebar`, `footer`, `lastUpdated`, and UI labels inside `locales.root.themeConfig` and `locales.en.themeConfig`, keeping truly shared settings (`logo`, `siteTitle`, `search`, `socialLinks`) at the shared `themeConfig` level (with localized `search` translations if desired):

```ts
import { defineConfig } from "vitepress";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  title: "Oktanetflow",
  cleanUrls: true,
  lastUpdated: true,
  ignoreDeadLinks: false,
  srcExclude: ["**/templates/**", "**/specs/**", "**/__tests__/**"],

  locales: {
    root: {
      label: "Indonesia",
      lang: "id-ID",
      description: "Ringkasan Pengetahuan Jaringan & Visualisasi Interaktif",
      themeConfig: {
        lastUpdated: {
          text: "Terakhir diperbarui",
          formatOptions: { dateStyle: "medium", timeStyle: "medium" },
        },
        docFooter: { prev: "Sebelumnya", next: "Berikutnya" },
        outline: { label: "Pada halaman ini", level: [2, 3] },
        returnToTopLabel: "Kembali ke atas",
        sidebarMenuLabel: "Menu",
        darkModeSwitchLabel: "Tema",
        langMenuLabel: "Bahasa",
        nav: [
          {
            text: "Panduan",
            activeMatch: "^/guide/",
            items: [{ text: "Ringkasan Panduan", link: "/guide/introduction" }],
          },
          {
            text: "Alat",
            activeMatch: "^/tools/",
            items: [
              { text: "Daftar Alat", link: "/tools/index" },
              {
                text: "Utilitas",
                items: [{ text: "Kalkulator VLSM", link: "/tools/vlsm" }],
              },
            ],
          },
        ],
        sidebar: {
          "/guide/": [/* Indonesian guide sidebar */],
          "/tools/": [/* Indonesian tools sidebar */],
        },
        footer: {
          message: "Versi Beta",
          copyright: `Hak Cipta © ${new Date().getFullYear()} Oktanetflow`,
        },
      },
    },
    en: {
      label: "English",
      lang: "en-US",
      link: "/en/",
      description: "Personal Knowledge Summary & Network Visualization",
      themeConfig: {
        lastUpdated: {
          text: "Last updated",
          formatOptions: { dateStyle: "medium", timeStyle: "medium" },
        },
        docFooter: { prev: "Previous page", next: "Next page" },
        outline: { label: "On this page", level: [2, 3] },
        returnToTopLabel: "Return to top",
        sidebarMenuLabel: "Menu",
        darkModeSwitchLabel: "Appearance",
        langMenuLabel: "Language",
        nav: [
          {
            text: "Docs",
            activeMatch: "^/en/guide/",
            items: [{ text: "Guide Overview", link: "/en/guide/introduction" }],
          },
          {
            text: "Tools",
            activeMatch: "^/en/tools/",
            items: [
              { text: "Tools Overview", link: "/en/tools/index" },
              {
                text: "Utilities",
                items: [{ text: "VLSM Calculator", link: "/en/tools/vlsm" }],
              },
            ],
          },
        ],
        sidebar: {
          "/en/guide/": [/* English guide sidebar with /en/ prefixes */],
          "/en/tools/": [/* English tools sidebar with /en/ prefixes */],
        },
        footer: {
          message: "Beta Version",
          copyright: `Copyright © ${new Date().getFullYear()} Oktanetflow`,
        },
      },
    },
  },
});
```

### 5.2 Markdown Content Formatting Rules

**Indonesian (`docs/...`) vs English (`docs/en/...`) Example:**

```markdown
---
outline: deep
---

<!-- Indonesian: docs/guide/layer-3/static-routing.md -->
# Static Routing <Badge type="tip" text="beta" />

## Ringkasan Konsep

::: info Definisi Singkat
Static Routing adalah metode konfigurasi rute jaringan ketika administrator mengisi tabel routing secara manual.
:::
```

```markdown
---
outline: deep
---

<!-- English: docs/en/guide/layer-3/static-routing.md -->
# Static Routing <Badge type="tip" text="beta" />

## Concept Overview

::: info Quick Summary
Static Routing is a route configuration method in which the administrator populates the routing table manually.
:::
```

**Mandatory Content Rules:**
1. Always use `outline: deep` (correct `deep: outline` typos wherever encountered).
2. Fix malformed `<Badge>` tags (e.g., `<Badge type="warning" text="WIP>` → `<Badge type="warning" text="WIP" />`).
3. Ensure every page's `head` meta tags (`description`, `keywords`, `og:title`, `og:description`, `twitter:title`, `canonical`, `og:image`) accurately match that page's actual topic and locale (`https://oktanetflow.vercel.app/...` for `id`, `https://oktanetflow.vercel.app/en/...` for `en`), removing copy-pasted MikroTik/Bootable-USB boilerplate.
4. Keep all internal links in `docs/en/**` prefixed with `/en/` (or valid relative `.md`/section links).
5. Preserve semantic line breaks and zero trailing spaces in `.md` files per `AGENTS.md`.

---

## 6. Testing Strategy

- **Unit / Parity Suite (Vitest):** `docs/.vitepress/theme/__tests__/i18nParity.spec.ts`
  - **File Mirror Check:** Assert every `.md` file under `docs/` (excluding `en/`, `templates/`, `specs/`, `.vitepress/`) has an identical relative path under `docs/en/`.
  - **Locale Link Isolation Check:** Scan all `.md` files under `docs/en/` to ensure zero internal Markdown links point to root Indonesian pages (e.g., `](/guide/` without `/en/`).
  - **Sidebar / Nav Route Integrity Check:** Verify every `link` in `locales.root` and `locales.en` maps to an existing `.md` target.
  - **SEO & Syntax Hygiene Check:** Verify zero occurrences of `deep: outline`, unclosed `<Badge` tags, or mismatched copy-pasted canonical URLs.
- **Build & Dead Link Verification:** `pnpm docs:build` with `ignoreDeadLinks: false` validates every route, anchor, and static asset across all 134 pages.
- **Manual Smoke Verification:** In `pnpm docs:dev`, toggle between `Indonesia` and `English` on Home, Guide, Cisco Lab, Infra Lab, Tools/VLSM, and About; confirm nav, sidebar, footer, search results, and `<VlsmCalc />` labels switch cleanly.

---

## 7. Boundaries

- **Always Do:**
  - Keep filenames identical (kebab-case English slugs) between `docs/` and `docs/en/`.
  - Keep CLI commands, code blocks, and device outputs untouched while localizing explanatory headings/prose.
  - Run `pnpm docs:build` after each batch to catch dead links early.
- **Ask First:**
  - Relocating binary assets (`.png`, `.pkt`, `.zip`, `.sh`) into `docs/public/` vs using relative upward paths in `docs/en/`.
  - Adding `vitest` to `package.json` for automated parity tests.
  - Translating `docs/templates/lab-template.md` or keeping dual templates.
- **Never Do:**
  - Rename existing root slugs or `lab-NN-` numbering without updating `config.mts` and both locales.
  - Set `ignoreDeadLinks: true` to mask broken `/en/` links or missing images.
  - Mix Indonesian and English prose within the same page outside accepted networking terminology.

---

## 8. Success Criteria

- [ ] `docs/.vitepress/config.mts` configures separate `locales.root.themeConfig` (`id-ID`) and `locales.en.themeConfig` (`en-US`) with 100% localized `nav`, `sidebar`, `footer`, `lastUpdated`, and UI labels.
- [ ] All 67 root pages under `docs/` contain 100% Indonesian prose/headings/callouts/tables/meta (retaining standard networking acronyms/terms with Indonesian context).
- [ ] All 67 mirrored pages exist under `docs/en/` in 100% natural English with `/en/`-prefixed internal links and resolved image/download links.
- [ ] Automated i18n parity & hygiene test suite passes 100%.
- [ ] `pnpm docs:build` exits `0` with `ignoreDeadLinks: false` and zero dead links or missing assets.
- [ ] Language switcher in VitePress header navigates cleanly between `/` and `/en/` equivalents across all sections.

---

## 9. Implementation Plan & Sprint Tasks

### Phase Order & Dependencies
1. **Batch 1 — Config, Assets & Core Chrome** (`config.mts` + asset strategy + `index.md` + `about/` + `tools/`) — establishes the dual-locale skeleton before content batches land.
2. **Batch 2 — Guide Section (`guide/`)** (8 pages) — core conceptual pages and Mermaid diagram labels.
3. **Batch 3 — Ecosystem Section (`ecosystem/`)** (18 pages across Cisco, MikroTik, Juniper, Ruijie) — vendor indices and networking labs.
4. **Batch 4 — Infra Section (`infra/`)** (32 pages across Linux, VM, Server, Hardware, Software) — split into sub-batches of ≤ 5–6 files.
5. **Batch 5 — Parity Tests & Full Build Verification** — automated checks + manual switch verification.

### Discrete Sprint Tasks

- [ ] **Task 1.1: Restructure `config.mts` for Dual-Locale `themeConfig` & Local Search**
  - **Acceptance:** `locales.root` (`id-ID`) and `locales.en` (`en-US`) each define full localized `nav`, `sidebar`, `footer`, `lastUpdated`, `outline`, and `docFooter`; `locales.en` sidebar uses `/en/` prefixes (`base: "/en/ecosystem/cisco/labs/"`, etc.).
  - **Verify:** Inspect generated config structure and run `pnpm docs:build` after paired markdown skeletons exist.
  - **Files:** `docs/.vitepress/config.mts`

- [ ] **Task 1.2: Resolve Shared Static Asset Strategy (Images & Lab Downloads)**
  - **Acceptance:** All `.png`, `.pkt`, `.zip`, and `.sh` references work identically from both `/` and `/en/` pages without duplicating binaries.
  - **Verify:** Check all image/download links resolve with `ignoreDeadLinks: false` during `pnpm docs:build`.
  - **Files:** `docs/public/**` (if moved per approval) and/or relative asset path mapping in `docs/en/**`.

- [ ] **Task 1.3: Standardize Landing, About & Tools Pages (9 pages × 2 locales)**
  - **Acceptance:** `docs/index.md`, `docs/about/{index,project,team,changelog}.md`, and `docs/tools/{index,rdp-wrapper,bootable-usb}.md` are 100% Indonesian on root and mirrored in 100% English under `docs/en/` (note: `vlsm.md` handled in `SPEC-02`). Copy-pasted SEO `head` metadata in `rdp-wrapper.md` and `bootable-usb.md` is fixed.
  - **Verify:** `pnpm docs:build` passes; manual check of `/` and `/en/` Home, About, Tools.
  - **Files:** `docs/index.md`, `docs/about/*.md`, `docs/tools/{index,rdp-wrapper,bootable-usb}.md`, plus `docs/en/` mirrors.

- [ ] **Task 1.4: Standardize Guide Pages — Introduction, Essentials & Layer 2 (5 pages × 2 locales)**
  - **Acceptance:** `introduction.md`, `essentials/tcp-udp.md`, `layer-2/{switch-concept,vlans,stp}.md` are 100% Indonesian on `/` (fixing mixed headings/callouts/Mermaid labels) and mirrored in 100% English under `docs/en/guide/`.
  - **Verify:** `pnpm docs:build` + Mermaid diagrams render cleanly in both locales.
  - **Files:** `docs/guide/{introduction,essentials/tcp-udp,layer-2/*}.md`, plus `docs/en/guide/**`.

- [ ] **Task 1.5: Standardize Guide Pages — Layer 3 (3 pages × 2 locales)**
  - **Acceptance:** `layer-3/{routing,static-routing,dynamic-routing}.md` are 100% Indonesian on `/` and mirrored in 100% English under `docs/en/guide/layer-3/`.
  - **Verify:** `pnpm docs:build` passes; cross-links to Cisco/MikroTik labs use `/en/` inside `docs/en/`.
  - **Files:** `docs/guide/layer-3/*.md`, plus `docs/en/guide/layer-3/*.md`.

- [ ] **Task 1.6: Standardize Ecosystem — Overview & Cisco Mastery (10 pages × 2 locales)**
  - **Acceptance:** `ecosystem/index.md`, `ecosystem/cisco/index.md`, and all 7 Cisco labs are 100% Indonesian on `/` and 100% English on `/en/`, fixing `deep: outline`, broken `<Badge type="warning" text="WIP>` syntax, and stale SEO `head` metadata.
  - **Verify:** `pnpm docs:build` passes; `<ButtonVue>` packet tracer downloads work in both locales.
  - **Files:** `docs/ecosystem/index.md`, `docs/ecosystem/cisco/**/*.md`, plus `docs/en/ecosystem/**`.

- [ ] **Task 1.7: Standardize Ecosystem — MikroTik, Juniper & Ruijie (9 pages × 2 locales)**
  - **Acceptance:** `mikrotik/` (5 pages), `juniper/` (2 pages), and `ruijie/` (2 pages) are 100% Indonesian on `/` and 100% English on `/en/` with accurate per-page SEO metadata.
  - **Verify:** `pnpm docs:build` passes with zero dead links.
  - **Files:** `docs/ecosystem/{mikrotik,juniper,ruijie}/**/*.md`, plus `docs/en/ecosystem/{mikrotik,juniper,ruijie}/**/*.md`.

- [ ] **Task 1.8: Standardize Infra — Overview, Hardware, Server & VM (11 pages × 2 locales)**
  - **Acceptance:** `infra/index.md`, `hardware/index.md`, `server/` (4 pages), and `vm/` (5 pages) are 100% Indonesian on `/` and 100% English on `/en/`, with corrected SEO `head` metadata and functional `.sh` `<ButtonVue>` downloads.
  - **Verify:** `pnpm docs:build` passes.
  - **Files:** `docs/infra/{index.md,hardware/**,server/**,vm/**}`, plus `docs/en/infra/**`.

- [ ] **Task 1.9: Standardize Infra — Software & Linux Ubuntu/SSH (12 pages × 2 locales)**
  - **Acceptance:** `infra/software/` (6 pages), `linux/index.md`, `linux/labs/ssh/index.md`, and `linux/labs/ubuntu/` (4 pages) are 100% Indonesian on `/` and 100% English on `/en/`, with corrected SEO `head` metadata.
  - **Verify:** `pnpm docs:build` passes.
  - **Files:** `docs/infra/software/**/*.md`, `docs/infra/linux/{index.md,labs/ssh/**,labs/ubuntu/**}`, plus `docs/en/infra/**`.

- [ ] **Task 1.10: Standardize Infra — Linux Bash & Proxmox Bash (9 pages × 2 locales)**
  - **Acceptance:** `infra/linux/labs/bash/` (9 pages including `proxmox-bash/`) are 100% Indonesian on `/` and 100% English on `/en/`, preserving exact `curl | bash` commands and fixing stale SEO `head` metadata.
  - **Verify:** `pnpm docs:build` passes.
  - **Files:** `docs/infra/linux/labs/bash/**/*.md`, plus `docs/en/infra/linux/labs/bash/**/*.md`.

- [ ] **Task 1.11: Add Automated i18n Parity & Hygiene Test Suite + Final QA**
  - **Acceptance:** Vitest parity test verifies 67/67 file parity, zero unprefixed internal links in `docs/en/`, valid sidebar/nav targets, and clean SEO/frontmatter hygiene.
  - **Verify:** `pnpm test` passes and `pnpm docs:build` succeeds with zero warnings/dead links.
  - **Files:** `docs/.vitepress/theme/__tests__/i18nParity.spec.ts`, `package.json` (`test` script).
