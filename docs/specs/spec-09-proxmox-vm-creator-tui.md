# SPEC-09: Proxmox VM Creator TUI Bilingual Lab (`lab-06`)

> **Status:** Completed & Verified (`pnpm test` + `pnpm docs:build`)  
> **Scope:** `docs/infra/linux/labs/bash/proxmox-bash/lab-06-quick-proxmox-vm-creator-tui.md`, `docs/en/infra/linux/labs/bash/proxmox-bash/lab-06-quick-proxmox-vm-creator-tui.md`, `index.md` (ID & EN), `docs/.vitepress/config.mts`, and `docs/specs/README.md`.  
> **Source Script:** [`pve-vm-creator-tui.sh`](../public/infra/linux/labs/bash/proxmox-bash/pve-vm-creator-tui.sh) (v2.0.0)  
> **Format Reference:** [`lab-01-quick-proxmox-server-specs-scanning.md`](../infra/linux/labs/bash/proxmox-bash/lab-01-quick-proxmox-server-specs-scanning.md)

---

## 1. Objective

### Problem Statement
The `pve-vm-creator-tui.sh` script (v2.0.0) already exists in `docs/public/infra/linux/labs/bash/proxmox-bash/pve-vm-creator-tui.sh`, but it does not yet have bilingual (`id-ID` and `en`) lab documentation pages, overview links, or sidebar entries in Oktanetflow.

### Goal
Publish aligned Indonesian (`/` root) and English (`/en/`) documentation pages for `pve-vm-creator-tui.sh` as **Lab 06** under `Proxmox Bash`, following the structure and SEO conventions of `lab-01` through `lab-05` while accurately documenting the script's real runtime requirements, profiles, and flags.

### Assumptions Surfacing (Confirm Before Implementation)
1. **Sequential Lab Numbering:** Existing labs in `proxmox-bash/` end at `lab-05-quick-proxmox-qpa-inspector.md`, so the new lab will be **`lab-06-quick-proxmox-vm-creator-tui.md`**.
2. **Concise Reference Parity:** By default, the page will match the concise format of `lab-01` / `lab-04` / `lab-05` (SEO frontmatter, H1 title, H2 execution section with the single `bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/pve-vm-creator-tui.sh | tr -d '\r')` command, and a `::: info` usage note summarizing prerequisites, profiles, and key CLI flags). *(Open question below asks whether you also want an expanded CLI flags / profile reference section.)*
3. **Script Unchanged:** `docs/public/infra/linux/labs/bash/proxmox-bash/pve-vm-creator-tui.sh` is treated as read-only source material and will not be modified.
4. **Sidebar Only:** Following `lab-01`–`lab-05`, `lab-06` is registered in both ID and EN `Proxmox Bash` sidebar groups in `docs/.vitepress/config.mts` and in both `proxmox-bash/index.md` files (top-level `nav` remains unchanged).

---

## 2. Tech Stack

- **Documentation Engine:** VitePress `2.0.0-alpha.15` (`id-ID` root + `en/` locale)
- **Package Manager:** `pnpm` (`pnpm@9.0.6`, enforced by `AGENTS.md`)
- **Test Runner:** Vitest (`vitest` via `docs/.vitepress/vitest.config.ts`)
- **Target Script Referenced:** `pve-vm-creator-tui.sh` v2.0.0 (Bash 4.0+, `qm`, `pvesm`, `curl`, optional `whiptail`/`dialog`/`qemu-img`)

---

## 3. Commands

```bash
# Start local VitePress dev server for manual ID/EN visual check
pnpm docs:dev

# Run i18n parity, frontmatter, and public-asset verification tests
pnpm test

# Run full VitePress production SSR build and dead-link validation
pnpm docs:build
```

---

## 4. Project Structure

```text
docs/
├── .vitepress/
│   └── config.mts                                                    ← Add Lab 06 to ID & EN Proxmox Bash sidebars
├── infra/linux/labs/bash/proxmox-bash/
│   ├── index.md                                                      ← Append Lab 06 link
│   └── lab-06-quick-proxmox-vm-creator-tui.md                        ← New Indonesian lab page
├── en/infra/linux/labs/bash/proxmox-bash/
│   ├── index.md                                                      ← Append Lab 06 link (/en/ prefixed)
│   └── lab-06-quick-proxmox-vm-creator-tui.md                        ← New English lab page
├── public/infra/linux/labs/bash/proxmox-bash/
│   └── pve-vm-creator-tui.sh                                         ← Existing script (read-only reference)
└── specs/
    ├── README.md                                                     ← Register SPEC-09 after approval/completion
    └── spec-09-proxmox-vm-creator-tui.md                             ← This specification
```

---

## 5. Code Style & Content Conventions

### Frontmatter & Markdown Pattern (aligned with `lab-01` / `lab-04` / `lab-05`)

```markdown
---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan TUI pembuat VM Proxmox VE & Cloud-Init menggunakan pve-vm-creator-tui.sh untuk server, desktop Cloud-Init, dan ISO."
  - - meta
    - name: keywords
      content: "Proxmox, Proxmox VE, Cloud-Init, VM Creator, Bash TUI, QCOW2, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 06: Pembuat VM Proxmox TUI - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Jalankan pve-vm-creator-tui.sh untuk membuat VM Server Cloud-Init, Desktop Cloud-Init, atau Desktop ISO di Proxmox VE secara interaktif maupun CLI."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - meta
    - name: "twitter:card"
      content: "summary_large_image"
  - - meta
    - name: "twitter:title"
      content: "Lab 06: Pembuat VM Proxmox TUI - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/lab-06-quick-proxmox-vm-creator-tui"
---

# Lab 06: Pembuat VM Proxmox TUI

## 1. Jalankan TUI Pembuat VM Proxmox

```bash
bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/pve-vm-creator-tui.sh | tr -d '\r')
```

::: info Catatan Penggunaan
...
:::
```

### Key Formatting Rules
- `outline: deep` frontmatter on every `.md` file (no `deep: outline` typo).
- Canonical URL must match exact locale path (`/infra/...` for ID, `/en/infra/...` for EN).
- No trailing whitespace; semantic line breaks in prose.
- Internal links inside `docs/en/` must use `/en/` prefix; shared `https://oktanetflow.vercel.app/infra/.../pve-vm-creator-tui.sh` URL matches the `docs/public/` path.
- Factual accuracy against `pve-vm-creator-tui.sh`:
  - Requires `root` on Proxmox VE (except `--dry-run` / `PVE_CREATOR_ALLOW_NONROOT=1`), Bash 4.0+, `qm`, `pvesm`, and `curl` (TUI via `whiptail`/`dialog` with pure-Bash fallback).
  - Supports 3 profiles (`server`, `desktop-cloudinit`, `desktop-iso`), `.deb` & RHEL official cloud images (cached in `/var/lib/vz/template/cache`), Proxmox vendor snippets, `--template`, `--start`, and `--dry-run`.

---

## 6. Testing Strategy

- **Automated Parity & Hygiene (`pnpm test`):**
  - Verifies 1:1 file parity between `docs/` and `docs/en/` in `docs/.vitepress/theme/__tests__/i18nParity.spec.ts`.
  - Validates `outline: deep` frontmatter, clean `<Badge />` tags, `/en/` internal link prefixes, and `docs/public/` asset resolution.
- **Build & Dead-Link Verification (`pnpm docs:build`):**
  - Confirms zero VitePress SSR errors and zero broken links across `config.mts` and `index.md` files.

---

## 7. Boundaries

- **Always do:**
  - Use `pnpm` exclusively (`pnpm test`, `pnpm docs:build`).
  - Keep exact 1:1 file parity between root (Indonesian) and `docs/en/` (English).
  - Verify every cited flag, profile, and dependency directly against `pve-vm-creator-tui.sh`.
  - Keep `docs/.vitepress/config.mts` sidebar entries in sync with created `.md` files.
- **Ask first:**
  - Before adding extra sections beyond the concise `lab-01`–`lab-05` format (e.g., CLI flag tables or Cloud-Init examples).
  - Before modifying `pve-vm-creator-tui.sh` or `package.json`.
- **Never do:**
  - Use `npm` or `yarn`.
  - Create files outside `docs/`.
  - Add `config.mts` links before creating the target `.md` files.
  - Invent undocumented script flags, OS targets, or defaults.

---

## 8. Success Criteria

1. `docs/infra/linux/labs/bash/proxmox-bash/lab-06-quick-proxmox-vm-creator-tui.md` and `docs/en/infra/linux/labs/bash/proxmox-bash/lab-06-quick-proxmox-vm-creator-tui.md` exist with accurate ID/EN SEO metadata, canonical URLs, `bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/pve-vm-creator-tui.sh | tr -d '\r')`, and verified usage notes.
2. Both `docs/infra/linux/labs/bash/proxmox-bash/index.md` and `docs/en/infra/linux/labs/bash/proxmox-bash/index.md` list Lab 06 with locale-correct links.
3. Both Indonesian and English `Proxmox Bash` sidebars in `docs/.vitepress/config.mts` include Lab 06.
4. `pnpm test` passes all test files with zero failures.
5. `pnpm docs:build` completes with exit code 0 and zero dead links.

---

## 9. Proposed Plan & Task Breakdown (Pending Spec Approval)

1. **Task 1 — Create bilingual Lab 06 Markdown pages (ID & EN)**
   - Acceptance: Both `.md` files follow the approved format and pass `i18nParity.spec.ts` checks.
   - Files: `docs/infra/linux/labs/bash/proxmox-bash/lab-06-quick-proxmox-vm-creator-tui.md`, `docs/en/infra/linux/labs/bash/proxmox-bash/lab-06-quick-proxmox-vm-creator-tui.md`.
2. **Task 2 — Update Proxmox Bash overview indexes and `config.mts` sidebars**
   - Acceptance: Lab 06 appears in both `index.md` files and both ID/EN sidebars in `docs/.vitepress/config.mts`.
   - Files: `docs/infra/linux/labs/bash/proxmox-bash/index.md`, `docs/en/infra/linux/labs/bash/proxmox-bash/index.md`, `docs/.vitepress/config.mts`.
3. **Task 3 — Verify build, parity tests, and update `docs/specs/README.md`**
   - Acceptance: `pnpm test` and `pnpm docs:build` succeed cleanly; `SPEC-09` status updated to Completed.
   - Verify: `pnpm test && pnpm docs:build`.

---

## 10. Open Questions

1. **Page Detail Level:** Should `lab-06` stay strictly concise like `lab-01` / `lab-04` / `lab-05` (just the `curl` command + `::: info` usage note), or should we add a compact second section summarizing the 3 profiles (`server`, `desktop-cloudinit`, `desktop-iso`) and common CLI examples (`--dry-run`, `--profile`, `--os`, `--template`)?
2. **Slug & Title:** Are `lab-06-quick-proxmox-vm-creator-tui.md` and titles **"Lab 06: Pembuat VM Proxmox TUI"** (ID) / **"Lab 06: Quick Proxmox VM Creator TUI"** (EN) approved?
