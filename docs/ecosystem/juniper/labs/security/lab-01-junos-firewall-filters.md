---
outline: deep
---

# Lab 01: Stateless Firewall Filters (Junos OS) <Badge type="tip" text="soon" />

::: tip Active Grind · JNCIA-Junos (UGC Template)
Template praktikum untuk penyusunan filter stateless (`firewall family inet`) dan proteksi Routing Engine (`lo0.0`).
:::

## 1. Prerequisites & Scope

- **Target Perangkat:** Juniper vMX / vSRX (`Junos OS`)
- **Fokus:** Match criteria (`from`), actions (`then`), dan counter verifikasi.

## 2. Configuration

```text
set firewall family inet filter <> term <> from protocol tcp
set firewall family inet filter <> term <> from destination-port ssh
set firewall family inet filter <> term <> then accept
set firewall family inet filter <> term <> then count dropped-pkts
set firewall family inet filter <> term <> then discard
```

## 3. Verification

- **Check 1:** `show firewall filter <>`
- **Check 2:** `show interfaces lo0`
