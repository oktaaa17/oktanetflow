# SPEC-02: VLSM Details Calculator & `docs/tools/vlsm.md` Upgrade

> **Status:** Completed & Verified (`pnpm test` + `pnpm docs:build` + Browser UI verification)  
> **Target Pages:** [`docs/tools/vlsm.md`](../tools/vlsm.md) (`id`) & `docs/en/tools/vlsm.md` (`en`)  
> **Component Root:** `docs/.vitepress/theme/components/` & `docs/.vitepress/theme/features/vlsm/`

---

## 1. Objective

### Problem Statement
Inspection of the current VLSM implementation reveals three major gaps:
1. **`docs/tools/vlsm.md` is an unrelated placeholder**: It currently renders `# Routing Concept <Badge type="tip" text="soon" />` with `deep: outline` frontmatter and a `"Coming soon"` tip block — no calculator and no VLSM guide.
2. **`docs/.vitepress/theme/components/VlsmCalc.vue` is only a stub CIDR slider**: At 88 lines, it accepts a single IP string (unvalidated) and `/1`–`/32` slider, computes only `Subnet Mask` and `Usable Hosts`, and uses plain HTML `<input>` + scoped CSS instead of the project's stored `shadcn-vue` / Tailwind CSS v4 / Reka UI stack.
3. **`VlsmCalc.vue` is not registered** in `docs/.vitepress/theme/index.ts`, and `docs/.vitepress/theme/features/vlsm/{composables,utils}` are empty placeholder directories.

### Goal
Transform `docs/tools/vlsm.md` (and its English mirror `docs/en/tools/vlsm.md`) into a production-grade, educational **VLSM (Variable Length Subnet Masking) Details Calculator Suite**:
- **True Multi-Subnet VLSM Planner:** Enter a base major network CIDR (e.g., `192.168.10.0/24`), define named subnets/departments with required host counts, optionally toggle RFC 3021 `/31` point-to-point links, and compute largest-first optimal allocations automatically.
- **Rich Subnet Details & Visual Space Map:** Display a proportional IPv4 address-space utilization bar (allocated blocks + remaining free CIDR blocks), full per-subnet table (Network, Prefix, Netmask, Wildcard, First/Last Usable, Broadcast, Total/Usable/Wasted, Efficiency %), and an expandable **Subnet Detail Inspector** with 32-bit binary network/host bit breakdown plus ready-to-copy Cisco IOS & MikroTik RouterOS snippets.
- **Modular Best-Practice Architecture:** Build pure TypeScript domain utilities under `docs/.vitepress/theme/features/vlsm/utils/`, reactive composables & i18n dictionary under `composables/`, focused UI subcomponents under `features/vlsm/components/`, reusing the stored `Button` component (`docs/.vitepress/theme/components/ui/button/`) alongside clean `shadcn-vue` primitives (`reka-ui` + `cn()` + `lucide-vue-next`).
- **Dual-Locale Native Integration:** React dynamically to VitePress `useData().lang` so `<VlsmCalc />` renders full Indonesian on `/tools/vlsm` and full English on `/en/tools/vlsm` from one shared codebase.

---

## 2. Tech Stack

- **Framework:** Vue 3 SFC (`<script setup lang="ts">`) embedded in VitePress `2.0.0-alpha.15`
- **Styling & UI Primitives (Already Installed):**
  - Tailwind CSS v4 (`@tailwindcss/vite` `^4.2.1`) + `tw-animate-css` (`^1.4.0`)
  - Reka UI (`reka-ui` `^2.9.1`)
  - `class-variance-authority` (`^0.7.1`), `clsx` (`^2.1.1`), `tailwind-merge` (`^3.5.0`)
  - Icons: `lucide-vue-next` (`^0.577.0`)
  - Existing stored components: `docs/.vitepress/theme/components/ui/button/{Button.vue,index.ts}` (`ButtonVue`) and `cn()` in `docs/.vitepress/theme/utils.ts`
- **TypeScript:** Strict mode (`tsconfig.json` with `@/* -> docs/*` path alias)
- **Testing (Proposed):** Vitest (`vitest` devDependency) + VitePress SSR build validation

---

## 3. Commands

```bash
# Development preview with hot reload
pnpm docs:dev

# Run VLSM unit & edge-case test suite (after Vitest approval)
pnpm test

# Run TypeScript check across theme & VLSM modules
pnpm exec tsc --noEmit

# Full VitePress SSR + bundle check (verifies SSR safety of VlsmCalc.vue)
pnpm docs:build
```

---

## 4. Project Structure

```text
docs/.vitepress/theme/
├── index.ts                              ← Register ButtonVue & VlsmCalc globally
├── style.css                             ← Tailwind v4 tokens (--chart-1..5, --border, etc.)
├── utils.ts                              ← Existing cn() helper
├── components/
│   ├── VlsmCalc.vue                      ← Thin top-level orchestrator (<VlsmCalc />)
│   └── ui/
│       ├── button/                       ← Stored shadcn-vue Button (existing)
│       │   ├── Button.vue
│       │   └── index.ts
│       ├── badge/                        ← New lightweight shadcn-vue Badge primitive
│       ├── card/                         ← New lightweight shadcn-vue Card primitives
│       └── input/                        ← New lightweight shadcn-vue Input primitive
└── features/
    └── vlsm/
        ├── types.ts                      ← Strict TS domain models & error unions
        ├── utils/
        │   ├── ipMath.ts                 ← Unsigned 32-bit IPv4 parsing, masks, binary, CIDR
        │   ├── vlsmAllocator.ts          ← Largest-first VLSM engine, overflow & free-block finder
        │   └── exporters.ts              ← CSV, JSON, Markdown table, Cisco/MikroTik CLI, URL query codec
        ├── composables/
        │   ├── useVlsmCalculator.ts      ← Reactive planner state, presets, validation, SSR-safe URL sync
        │   └── useVlsmI18n.ts            ← Complete id / en dictionary driven by VitePress useData().lang
        ├── components/
        │   ├── VlsmNetworkConfig.vue     ← Major CIDR input, presets, RFC 3021 /31 toggle, summary stats
        │   ├── VlsmRequirementsEditor.vue← Add/edit/remove/reorder subnet requirements + inline validation
        │   ├── VlsmAddressMap.vue        ← Proportional visual IP space utilization bar + free CIDR blocks
        │   ├── VlsmAllocationTable.vue   ← Full responsive allocation details table + sort/copy actions
        │   ├── VlsmSubnetInspector.vue   ← Binary octet viewer (network vs host bits) + CLI snippets
        │   └── VlsmExportBar.vue         ← Copy Markdown, Download CSV/JSON, Copy Share URL
        └── __tests__/
            ├── ipMath.spec.ts            ← IPv4 & binary math unit tests
            ├── vlsmAllocator.spec.ts     ← VLSM allocation, tie-breaking, /31, & overflow tests
            └── exporters.spec.ts         ← CSV/CLI/URL serialization roundtrip tests

docs/tools/vlsm.md                        ← Full Indonesian guide + <VlsmCalc /> + worked example
docs/en/tools/vlsm.md                     ← Full English guide + <VlsmCalc /> + worked example
```

---

## 5. Code Style & Architectural Best Practices

### 5.1 Pure Unsigned 32-Bit Math (`features/vlsm/utils/ipMath.ts`)
JavaScript bitwise operators return signed 32-bit integers (`192.168.1.0` becomes negative unless normalized with `>>> 0`). All IP arithmetic MUST stay unsigned and side-effect free:

```ts
export function ipToUint32(ip: string): number | null {
  const trimmed = ip.trim();
  const parts = trimmed.split(".");
  if (parts.length !== 4) return null;

  let result = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    if (part.length > 1 && part.startsWith("0")) return null; // Reject ambiguous leading zeros
    const octet = Number(part);
    if (octet < 0 || octet > 255) return null;
    result = ((result << 8) | octet) >>> 0;
  }
  return result;
}

export function prefixToMaskUint32(prefix: number): number {
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    throw new RangeError(`Invalid CIDR prefix: ${prefix}`);
  }
  return prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
}
```

### 5.2 Reusing Stored `Button` & `cn()` + VitePress Style Isolation
- Import stored `Button` from `@/.vitepress/theme/components/ui/button` and `cn` from `@/.vitepress/theme/utils`.
- Wrap `<VlsmCalc />` root container with VitePress's `.vp-raw` class (and explicit border/table classes) so `.vp-doc table`, `.vp-doc th/td`, and `.vp-doc h2/h3` styles never distort the calculator UI in Light or Dark mode.
- **VitePress `base.css` Cascade Fix:** VitePress's `theme-default/styles/base.css` ships unlayered element resets (`button { background-color: transparent; padding: 0; border: 0; }`, `input { background-color: transparent; }`), which override Tailwind CSS v4 `@layer utilities`. `docs/.vitepress/theme/style.css` scopes unlayered overrides to `.vp-raw [data-slot='button']`, `[data-slot='input']`, and `[data-slot='vlsm-tab']` so variant colors, borders, and padding render faithfully without affecting VitePress navbar/sidebar chrome.
- **VitePress Natural Surface Alignment (`docs/.vitepress/theme/style.css`):**
  - Bind Tailwind/shadcn CSS tokens in `:root` (Light) and `.dark` (Dark) directly to VitePress's native palette (`--background: var(--vp-c-bg)`, `--card: var(--vp-c-bg-soft)`, `--popover: var(--vp-c-bg-elv)`, `--muted`/`--secondary: var(--vp-c-gray-3)`, `--border`/`--input` mapped to `--vp-c-divider` / `--vp-c-border`) so VLSM cards, inputs, and buttons integrate naturally with the site's surface (`#ffffff` / `#f6f6f7` light, `#1b1b1f` / `#202127` dark) rather than pitch-black `oklch(0.145 0 0)`.
- **IPv4 Address Space Map Visual Differentiation (`VlsmAddressMap.vue`):**
  - Use an 8-hue high-contrast accessible palette (Blue, Emerald, Violet, Orange, Cyan, Rose, Indigo, Teal) applied explicitly to each subnet segment bar (`backgroundColor` + `color`) so adjacent subnets are unmistakably distinct in both Light and Dark themes.
  - Render the Free Space segment with a diagonal-hatched stripe pattern (`repeating-linear-gradient`) to visually separate unallocated capacity from both allocated blocks and the card background.
  - Display clickable color-coded legend chips per allocated subnet (`name · /prefix · blockSize`) alongside the Free Space legend swatch.
- Guard every browser-only API (`window.location`, `navigator.clipboard`, `Blob`/`URL.createObjectURL`) inside `onMounted` or click handlers so VitePress SSR (`pnpm docs:build`) succeeds cleanly.

```vue
<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";
import { Copy, RotateCcw } from "lucide-vue-next";
import { Button } from "@/.vitepress/theme/components/ui/button";
import { cn } from "@/.vitepress/theme/utils";

const { lang } = useData();
const isId = computed(() => lang.value.startsWith("id"));
</script>

<template>
  <section class="vp-raw my-6 rounded-xl border border-border bg-card text-card-foreground shadow-sm">
    <div :class="cn('flex flex-wrap items-center justify-between gap-3 border-b border-border p-4')">
      <Button variant="outline" size="sm" @click="$emit('reset')">
        <RotateCcw class="size-4" />
        {{ isId ? "Atur Ulang" : "Reset" }}
      </Button>
      <Button variant="default" size="sm" @click="$emit('copy')">
        <Copy class="size-4" />
        {{ isId ? "Salin Tabel" : "Copy Table" }}
      </Button>
    </div>
  </section>
</template>
```

### 5.3 VLSM Allocation Rules (Domain Specification)
1. **Major CIDR Input:** Accepts `A.B.C.D/P` (`0 <= P <= 30` for multi-subnet VLSM; `/31` & `/32` handled gracefully with clear explanatory banner). If host bits are non-zero (e.g., `192.168.1.50/24`), normalize to network base `192.168.1.0/24` and display a non-destructive alignment notice with the exact normalized CIDR.
2. **Host-to-Prefix Formula:**
   - Standard mode (default): For `requiredHosts >= 1`, compute `hostBits = Math.max(2, Math.ceil(Math.log2(requiredHosts + 2)))`, yielding prefix `32 - hostBits`, block size `2 ** hostBits`, usable hosts `(2 ** hostBits) - 2`.
   - RFC 3021 `/31` Point-to-Point mode (optional toggle): When enabled and `requiredHosts <= 2` (specifically `1` or `2` link endpoints), allow `/31` (`blockSize = 2`, `usableHosts = 2`, First Usable = Network ID, Last Usable = Network ID + 1, Broadcast = `N/A (RFC 3021)`).
3. **Largest-First Deterministic Allocation:**
   - Sort active rows by `requiredHosts` descending; break ties by original insertion index.
   - Allocate sequentially from `majorNetworkStart`; track exact `cursorIp`.
   - If `cursorIp + blockSize - 1 > majorBroadcast`, mark the subnet `status: "overflow"` with exact shortfall details while preserving earlier valid allocations.
4. **Free Space Decomposition:**
   - Compute remaining unallocated addresses after the final valid subnet (`majorBroadcast - cursorIp + 1`) and decompose the exact remaining gap into maximal aligned CIDR blocks (e.g., `/26 + /27`) for display in the Address Space Map.

---

## 6. Testing Strategy

- **Framework:** Vitest (`pnpm test`), running pure Node environment tests stored under `docs/.vitepress/theme/features/vlsm/__tests__/` (excluded from VitePress build via `srcExclude: ["**/__tests__/**"]`).
- **Required Test Cases:**
  1. **`ipMath.spec.ts`:**
     - Valid IPv4 parsing (`0.0.0.0`, `10.0.0.1`, `192.168.255.254`, `255.255.255.255`) and unsigned 32-bit handling (no negative sign bugs for `>= 128.0.0.0`).
     - Rejection of malformed IPs (`256.1.1.1`, `192.168.1`, `192.168.01.1`, non-numeric strings).
     - Prefix-to-netmask, wildcard mask, binary dotted formatting, and network/host bit split indexes.
  2. **`vlsmAllocator.spec.ts`:**
     - Classic textbook example (`192.168.10.0/24` with `[100, 50, 25, 10, 2]` hosts → `/25`, `/26`, `/27`, `/28`, `/30`) verifying non-overlapping contiguous ranges.
     - Unsorted user input automatically allocates largest-first while preserving original tie order.
     - Boundary host counts (`1, 2, 6, 14, 30, 62, 126, 254` → exact prefix transitions `/30` through `/24`, and `3` → `/29` instead of `/30`).
     - RFC 3021 `/31` toggle behavior (`2` hosts → `/31` with `usableHosts = 2` vs `/30` when toggle off).
     - Capacity overflow detection when sum of required block sizes exceeds major network size (`overflow` status, zero crash, accurate remaining/needed counts).
     - Free-space CIDR decomposition accuracy (`allocatedTotal + freeTotal === majorBlockSize`).
  3. **`exporters.spec.ts`:**
     - CSV escaping (subnet names containing commas/quotes), Markdown table alignment, Cisco IOS & MikroTik RouterOS command formatting, and URL query encode/decode roundtrip.
- **SSR & Build Test:** `pnpm docs:build` must render `/tools/vlsm` and `/en/tools/vlsm` cleanly in Node SSR without `window`/`document` errors.

---

## 7. Boundaries

- **Always Do:**
  - Use TypeScript strict typing (`strict: true` per `tsconfig.json`) with zero `any`.
  - Reuse stored `Button` (`docs/.vitepress/theme/components/ui/button`) and `cn()` (`docs/.vitepress/theme/utils.ts`).
  - Keep all pure subnet math decoupled from Vue reactivity inside `features/vlsm/utils/`.
  - Support both `id` and `en` locales reactively via `useData().lang`.
  - Guard all browser APIs for VitePress SSR compatibility.
- **Ask First:**
  - Adding `vitest` (and optionally `vue-tsc` or `@vue/test-utils`) to `package.json`.
  - Adding new `shadcn-vue` components via CLI that would modify `components.json` (prefer creating lightweight local `ui/` components directly without modifying `components.json` unless approved).
- **Never Do:**
  - Leave `docs/tools/vlsm.md` with `# Routing Concept` or `deep: outline`.
  - Duplicate `VlsmCalc.vue` into separate `VlsmCalcId.vue` and `VlsmCalcEn.vue` files.
  - Perform IPv4 math with floating-point string hacks or unmasked signed 32-bit shifts.

---

## 8. Success Criteria

- [ ] `docs/.vitepress/theme/index.ts` registers `VlsmCalc` globally alongside `ButtonVue`.
- [ ] `docs/.vitepress/theme/features/vlsm/` contains modular `types.ts`, `utils/`, `composables/`, `components/`, and `__tests__/`.
- [ ] All Vitest unit tests (`ipMath`, `vlsmAllocator`, `exporters`) pass 100%.
- [ ] TypeScript check (`tsc --noEmit`) passes with zero errors.
- [ ] `VlsmCalc` calculates multi-subnet VLSM allocations, detects overflows, visualizes IP space + free CIDR blocks, inspects binary bits & CLI snippets, and exports CSV/JSON/Markdown/Share URL.
- [ ] `VlsmCalc` switches every label, validation message, preset name, and tooltip cleanly between Indonesian (`/tools/vlsm`) and English (`/en/tools/vlsm`).
- [ ] `docs/tools/vlsm.md` (ID) and `docs/en/tools/vlsm.md` (EN) render `<VlsmCalc />` inside `.vp-raw` without `.vp-doc` style leaks, paired with clear VLSM guides and worked examples.
- [ ] `pnpm docs:build` succeeds with zero SSR or dead-link errors in both Light and Dark themes.

---

## 9. Implementation Plan & Sprint Tasks

### Phase Order & Dependencies
1. **Test Runner Setup** → 2. **Domain Types & Pure VLSM Engine + Unit Tests** → 3. **Composables & Bilingual i18n** → 4. **UI Primitives** → 5. **VLSM Feature Subcomponents & `VlsmCalc.vue` Registration** → 6. **Upgrade `docs/tools/vlsm.md` & `docs/en/tools/vlsm.md` + Final Verification**.

### Discrete Sprint Tasks

- [ ] **Task 2.1: Configure Vitest & Type-Check Script (Ask First Gate)**
  - **Acceptance:** `vitest` added to `devDependencies` (via `pnpm add -D vitest`), `"test": "vitest run --config docs/.vitepress/vitest.config.ts"` added to `package.json`, `srcExclude` excludes `**/__tests__/**`.
  - **Verify:** `pnpm test --version` or sample run succeeds.
  - **Files:** `package.json`, `docs/.vitepress/config.mts`, `docs/.vitepress/vitest.config.ts`.

- [ ] **Task 2.2: Implement VLSM Domain Types & Unsigned IPv4 Math Utilities**
  - **Acceptance:** `types.ts` and `ipMath.ts` implement strict IPv4 parsing/formatting, CIDR mask/wildcard/broadcast calculation, binary octet splitting, and free-gap CIDR decomposition with zero signed-int bugs.
  - **Verify:** `ipMath.spec.ts` covers valid/invalid IPs, high-bit `>= 128.x` networks, `/30`–`/32`, and passes 100%.
  - **Files:** `docs/.vitepress/theme/features/vlsm/types.ts`, `docs/.vitepress/theme/features/vlsm/utils/ipMath.ts`, `docs/.vitepress/theme/features/vlsm/__tests__/ipMath.spec.ts`.

- [ ] **Task 2.3: Implement VLSM Allocation Engine & Exporters + Unit Tests**
  - **Acceptance:** `vlsmAllocator.ts` implements largest-first sorting, host+2 sizing, optional RFC 3021 `/31`, overflow diagnostics, utilization metrics, and free-block list. `exporters.ts` generates CSV, JSON, Markdown table, Cisco/MikroTik CLI snippets, and URL query serialization.
  - **Verify:** `vlsmAllocator.spec.ts` and `exporters.spec.ts` pass 100%.
  - **Files:** `docs/.vitepress/theme/features/vlsm/utils/vlsmAllocator.ts`, `docs/.vitepress/theme/features/vlsm/utils/exporters.ts`, `docs/.vitepress/theme/features/vlsm/__tests__/vlsmAllocator.spec.ts`, `docs/.vitepress/theme/features/vlsm/__tests__/exporters.spec.ts`.

- [ ] **Task 2.4: Build Composables (`useVlsmCalculator` & `useVlsmI18n`)**
  - **Acceptance:** Reactive state manages major CIDR, presets, subnet CRUD, RFC 3021 toggle, selected subnet inspector, and SSR-safe URL query sync; `useVlsmI18n` reads `useData().lang` and provides complete `id` / `en` UI strings.
  - **Verify:** TypeScript check passes; locale switching dynamically switches all labels.
  - **Files:** `docs/.vitepress/theme/features/vlsm/composables/useVlsmCalculator.ts`, `docs/.vitepress/theme/features/vlsm/composables/useVlsmI18n.ts`.

- [ ] **Task 2.5: Add Lightweight UI Primitives Using Existing Theme Stack**
  - **Acceptance:** `badge`, `card`, and `input` primitives built in `docs/.vitepress/theme/components/ui/` following `Button.vue` pattern (`cn()`, Tailwind v4 CSS variables, `reka-ui` where applicable, without altering `components.json`).
  - **Verify:** TypeScript check passes; primitives respect light and `.dark` theme tokens.
  - **Files:** `docs/.vitepress/theme/components/ui/badge/Badge.vue`, `docs/.vitepress/theme/components/ui/badge/index.ts`, `docs/.vitepress/theme/components/ui/card/Card.vue`, `docs/.vitepress/theme/components/ui/input/Input.vue`.

- [ ] **Task 2.6: Build VLSM Feature Subcomponents (`VlsmNetworkConfig`, `RequirementsEditor`, `AddressMap`)**
  - **Acceptance:** Network config card supports CIDR input + preset buttons + RFC 3021 toggle + alignment notice; Requirements editor allows add/remove/host editing with inline validation; Address map renders proportional color-coded blocks and remaining free CIDR blocks.
  - **Verify:** `pnpm docs:dev` visual check in light/dark mode and mobile/desktop viewports.
  - **Files:** `docs/.vitepress/theme/features/vlsm/components/VlsmNetworkConfig.vue`, `docs/.vitepress/theme/features/vlsm/components/VlsmRequirementsEditor.vue`, `docs/.vitepress/theme/features/vlsm/components/VlsmAddressMap.vue`.

- [ ] **Task 2.7: Build `VlsmAllocationTable`, `VlsmSubnetInspector`, `VlsmExportBar` & Register `VlsmCalc.vue`**
  - **Acceptance:** Detailed allocation table displays all subnet fields + overflow badges; clicking a row opens the Subnet Inspector (32-bit binary network/host view + Cisco IOS / MikroTik CLI copy); Export bar supports CSV/JSON/Markdown/Share URL; `VlsmCalc.vue` orchestrates all subcomponents inside `.vp-raw` and is globally registered in `docs/.vitepress/theme/index.ts`.
  - **Verify:** `pnpm docs:build` passes SSR cleanly; `pnpm test` passes.
  - **Files:** `docs/.vitepress/theme/features/vlsm/components/VlsmAllocationTable.vue`, `docs/.vitepress/theme/features/vlsm/components/VlsmSubnetInspector.vue`, `docs/.vitepress/theme/features/vlsm/components/VlsmExportBar.vue`, `docs/.vitepress/theme/components/VlsmCalc.vue`, `docs/.vitepress/theme/index.ts`.

- [ ] **Task 2.8: Upgrade `docs/tools/vlsm.md` (ID) & Create `docs/en/tools/vlsm.md` (EN)**
  - **Acceptance:** Replace `# Routing Concept` placeholder in `docs/tools/vlsm.md` with proper `outline: deep` frontmatter, SEO `head` metadata, `<VlsmCalc />`, VLSM concept explanation, worked case study, and CIDR reference table in full Indonesian; create matching English page at `docs/en/tools/vlsm.md`.
  - **Verify:** `pnpm docs:build` passes with zero dead links; manual check of `/tools/vlsm` and `/en/tools/vlsm` in browser.
  - **Files:** `docs/tools/vlsm.md`, `docs/en/tools/vlsm.md`.
