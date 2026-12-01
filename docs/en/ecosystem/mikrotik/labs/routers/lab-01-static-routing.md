---
outline: deep
head:
  - - meta
    - name: description
      content: "Learn MikroTik Static Routing basics: adding gateway routes in RouterOS and verifying connectivity inside PNETLab."
  - - meta
    - name: keywords
      content: "MikroTik, Static Routing, RouterOS, PNETLab, Networking Lab, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: MikroTik Static Routing Basics - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Hands-on tutorial configuring static routes on MikroTik RouterOS with a downloadable PNETLab lab file."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/ecosystem/mikrotik/labs/routers/lab-static-route.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/ecosystem/mikrotik/labs/routers/lab-01-static-routing"
---

# Lab 01: Static Routing Basics <Badge type="warning" text="WIP" />

## 1. High-Level Concept

> **TL;DR:** Static routing on MikroTik RouterOS explicitly forwards traffic toward a specified gateway using `/ip route add`.

- **Role:** Layer 3 Packet Forwarding
- **Standard:** MikroTik RouterOS Static Route
- **Why use it?** Simple, lightweight, and reliable for single-uplink or fixed topologies.

## 2. Lab Topology

![MikroTik Static Routing Topology](/ecosystem/mikrotik/labs/routers/lab-static-route.png)

| Device | Interface | IP Address      | Role |
| :----- | :-------- | :-------------- | :--- |
| R-1    | ETH1      | 192.168.197.147 | NAT  |
| R-2    | ETH1      | 192.168.197.146 | NAT  |
| R-3    | ETH1      | 192.168.197.145 | NAT  |

## 3. Configuration Guide

### Step 1: Base Static Route Configuration

Open the RouterOS terminal (or Winbox Terminal) and add the default gateway route:

```bash
/ip route add dst-address=0.0.0.0/0 gateway=192.168.197.2
```

::: info PNETLab Subnet Note
When all nodes share a common NAT cloud subnet in PNETLab, pointing `0.0.0.0/0` to the shared gateway (`192.168.197.2`) provides outbound reachability.
If you segment links across distinct `/30` subnets, update `dst-address` and `gateway` accordingly for each target network.
:::

## 4. Verification & Troubleshooting

**Key Commands:**

- **Network Test:** `R1: ping 192.168.197.145`, `R1: ping 192.168.197.2`
- **Check 1:** Are pings to peer routers succeeding?
- **Check 2:** Are pings to the default gateway working?

## 5. Personal Notes (The Oktanetflow Touch)

- **Difficulty:** Easy
- **Mistake I Made:** MikroTik's Winbox GUI makes inspecting live route flags and gateways much easier for beginners than pure CLI alone.
- **Related Resources:**
  - [Static Routing](/en/guide/layer-3/static-routing)
- **Downloads:**
  <ButtonVue variant="secondary" as="a" class="no-underline!" href="/ecosystem/mikrotik/labs/routers/STATIC_ROUTE.unl" download>
  STATIC_ROUTE.unl (Full Config)
  </ButtonVue>
