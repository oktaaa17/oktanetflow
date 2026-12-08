---
outline: deep
---

# Lab 01: Static Routing (Junos OS) <Badge type="tip" text="soon" />

::: tip Active Grind · JNCIA-Junos (UGC Template)
This lab template is structured for authentic PNETLab / vMX field notes. Review the core theory under [Static Routing](/en/guide/layer-3/static-routing).
:::

## 1. Prerequisites & Topology

- **Target Device:** Juniper vMX / vSRX (`Junos OS`)
- **Topology / Lab File:** `<>`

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
