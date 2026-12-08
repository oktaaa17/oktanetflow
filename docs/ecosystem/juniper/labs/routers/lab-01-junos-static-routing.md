---
outline: deep
---

# Lab 01: Static Routing (Junos OS) <Badge type="tip" text="soon" />

::: tip Active Grind · JNCIA-Junos (UGC Template)
Template praktikum ini disiapkan untuk pengisian catatan lab PNETLab / vMX secara autentik. Lihat teori dasar di [Static Routing](/guide/layer-3/static-routing).
:::

## 1. Prerequisites & Topology

- **Target Perangkat:** Juniper vMX / vSRX (`Junos OS`)
- **Topologi / Lab File:** `<>`

```mermaid
flowchart LR
  R1["vMX-R1"] ---|"<>"| R2["vMX-R2"]
```

## 2. Configuration

```text
set routing-options static route <> next-hop <>
commit check
commit and-quit
```

## 3. Verification

- **Check 1:** `show route protocol static`
- **Check 2:** `ping <>`
