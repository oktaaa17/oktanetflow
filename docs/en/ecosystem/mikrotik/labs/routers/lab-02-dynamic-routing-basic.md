---
outline: deep
head:
  - - meta
    - name: description
      content: "Learn MikroTik Dynamic Routing basics: configuring RIP on RouterOS and verifying automatic route exchange across routers."
  - - meta
    - name: keywords
      content: "MikroTik, Dynamic Routing, RIP, RouterOS, Networking Lab, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 02: MikroTik Dynamic Routing Basic (RIP) - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Hands-on tutorial configuring RIP routing and network advertisements on MikroTik RouterOS."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/ecosystem/mikrotik/labs/routers/lab-02-dynamic-routing-basic"
---

# Lab 02: Dynamic Routing Basic <Badge type="warning" text="WIP" />

## 1. High-Level Concept

> **TL;DR:** Dynamic routing with RIP on MikroTik RouterOS lets peer routers automatically advertise and learn reachable network prefixes.

- **Role:** Automated Layer 3 Route Exchange
- **Standard:** RIP (RFC 2453)
- **Why use it?** Eliminates manual static route maintenance across every router as topologies expand.

## 2. Lab Topology

| Device | Interface | IP Address      | Role |
| :----- | :-------- | :-------------- | :--- |
| R-1    | ETH1      | 192.168.197.147 | NAT  |
| R-2    | ETH1      | 192.168.197.146 | NAT  |
| R-3    | ETH1      | 192.168.197.145 | NAT  |

## 3. Configuration Guide

### Step 1: Base Gateway Route Configuration

Add the base gateway route when running inside a shared lab network:

```bash
/ip route add dst-address=0.0.0.0/0 gateway=192.168.197.2
```

::: info PNETLab Topology Note
If you segment links across dedicated `/30` subnets, update the route destination and gateway per link.
:::

### Step 2: Protocol Specifics

#### Step 2.1: Dynamic Routing Configuration (RIP)

```bash
/routing rip add interface=ether1
/routing rip neighbor add address=192.168.197.0/24
/routing rip network add network=192.168.197.0/24
```

::: tip RIP Configuration Tip
Enable RIP on peer-facing interfaces and verify that every subnet you want advertised is listed under `/routing rip network`.
:::

## 4. Verification & Troubleshooting

**Key Commands:**

- **Network Test:** `R1: ping 192.168.197.145`, `R1: ping 192.168.197.2`
- **Check 1:** Are pings to target peer routers succeeding?
- **Check 2:** Are pings to the default gateway working?

## 5. Personal Notes (The Oktanetflow Touch)

- **Difficulty:** Medium
- **Mistake I Made:** Dynamic routing requires accurate network advertisements on every participating router before routes populate reliably.
- **Related Resources:**
  - [Dynamic Routing](/en/guide/layer-3/dynamic-routing)
