---
outline: deep
---

# Lab 02: OSPF Single-Area (Junos OS) <Badge type="tip" text="soon" />

::: tip Active Grind · JNCIA-Junos (UGC Template)
Template praktikum ini disiapkan untuk dokumentasi lab OSPF Area 0 di Junos OS. Lihat teori dasar di [Dynamic Routing](/guide/layer-3/dynamic-routing).
:::

## 1. Prerequisites & Topology

- **Target Perangkat:** Juniper vMX / vSRX (`Junos OS`)
- **Area:** `0.0.0.0` (Backbone)

```mermaid
flowchart LR
  R1["vMX-R1 (Area 0)"] <-->|"OSPF Adjacency"| R2["vMX-R2 (Area 0)"]
```

## 2. Configuration

```text
set protocols ospf area 0.0.0.0 interface <>
set protocols ospf area 0.0.0.0 interface lo0.0 passive
commit check
commit and-quit
```

## 3. Verification

- **Check 1:** `show ospf neighbor`
- **Check 2:** `show ospf database`
- **Check 3:** `show route protocol ospf`
