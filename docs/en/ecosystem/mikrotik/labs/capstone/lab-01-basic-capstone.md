---
outline: deep
head:
  - - meta
    - name: description
      content: "Complete Lab 01 Basic Capstone guide using MikroTik RouterOS. Configure OSPF, NAT masquerade, DNS forwarding, and Simple Queue via Winbox 4.0."
  - - meta
    - name: keywords
      content: "MikroTik RouterOS, Capstone Lab, OSPF Configuration, NAT Masquerade, DNS Settings, Winbox 4.0, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: MikroTik Basic Capstone - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Hands-on tutorial configuring OSPF, NAT, and DNS on MikroTik RouterOS via Winbox 4.0."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/ecosystem/mikrotik/labs/capstone/MIKROTIK_DASAR_TOPOLOGY.png"
  - - meta
    - name: "twitter:card"
      content: "summary_large_image"
  - - meta
    - name: "twitter:title"
      content: "Lab 01: MikroTik Basic Capstone - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/ecosystem/mikrotik/labs/capstone/lab-01-basic-capstone"
---

# Lab 01: MikroTik Basic Capstone (OSPF, NAT, DNS) via Winbox 4.0 <Badge type="warning" text="wip" />

## 1. High-Level Concept

> **TL;DR:** An end-to-end MikroTik RouterOS topology integrating OSPF routing, NAT masquerade, DNS relay, and Simple Queue.

- **Role:** Layer 3 Routing Protocol & Edge Gateway Services
- **Standard:** OSPF (RFC 2328)
- **Why use it?** Within a single Autonomous System (AS), OSPF provides fast automatic convergence and effortless scalability compared to manual static routing.

## 2. Lab Topology

![MikroTik Capstone Topology](/ecosystem/mikrotik/labs/capstone/MIKROTIK_DASAR_TOPOLOGY.png)

::: warning Topology Note
This **MikroTik RouterOS** lab layout is structured in the simulator so every router interface exposes reachable MAC addresses to Winbox neighbor discovery.
:::

##### R-MAIN:

| Device | Interface | IP Address         | Role                  |
| :----- | :-------- | :----------------- | :-------------------- |
| R-MAIN | eth1      | 192.168.197.141/24 | Backbone-Core / Uplink|
|        | eth2      | 172.16.1.1/30      | OSPF Bridge Interface |
|        | eth3      | 172.16.2.1/30      | OSPF Bridge Interface |
|        | eth4      | 172.16.3.1/30      | OSPF Bridge Interface |
|        | eth5      | 172.16.4.1/30      | OSPF Bridge Interface |

##### NET-B:

| Device | Interface | IP Address    | Role   |
| :----- | :-------- | :------------ | :----- |
| NET-B  | eth1      | 172.16.1.2/30 | AREA 0 |

##### NET-C:

| Device | Interface | IP Address    | Role   |
| :----- | :-------- | :------------ | :----- |
| NET-C  | eth2      | 172.16.4.2/30 | AREA 0 |

##### NET-E:

| Device | Interface | IP Address    | Role   |
| :----- | :-------- | :------------ | :----- |
| NET-E  | eth1      | 172.16.2.2/30 | AREA 0 |

##### NET-G:

| Device | Interface | IP Address    | Role   |
| :----- | :-------- | :------------ | :----- |
| NET-G  | eth1      | 172.16.3.2/30 | AREA 0 |

::: info OSPF Wildcard Reference
For reference when translating prefixes to wildcard masks: `/24` (`255.255.255.0`) corresponds to wildcard `0.0.0.255`.
:::

## 3. Configuration Guide

### Step 1: Base Configuration

Open Winbox and set each router's identity to match the topology table:

```text
System > Identity > Name: R-MAIN
# Repeat for NET-B, NET-C, NET-E, and NET-G per the topology table
```

::: details CLI Equivalent
`/system identity set name=R-MAIN`
:::

### Step 2: Protocol Specifics

#### Step 2.1: R-MAIN Firewall NAT & DNS Configuration via Winbox

```text
IP > FIREWALL > NAT
CHAIN=srcnat
ACTION=masquerade
OUT-INTERFACE=eth1

IP > DNS > SETTINGS
SERVERS=8.8.8.8
ALLOW-REMOTE-REQUESTS=yes
```

#### Step 2.2: IP Interface Configuration

```text
IP > ADDRESSES > ADDRESS
R-MAIN eth2 172.16.1.1/30
R-MAIN eth3 172.16.2.1/30
R-MAIN eth4 172.16.3.1/30
R-MAIN eth5 172.16.4.1/30

NET-B eth1 172.16.1.2/30
# Repeat for NET-C, NET-E, and NET-G per the topology table
```

#### Step 2.3: OSPF Configuration

```bash
# R-MAIN
/routing ospf instance add name=default-v2 version=2 originate-default=if-installed
/routing ospf area add instance=default-v2 name=backbone area-id=0.0.0.0
/routing ospf interface-template add area=backbone interfaces=eth2
# Repeat interface templates for eth3, eth4, and eth5 on R-MAIN

# NET-B
/routing ospf instance add name=default-v2 version=2
/routing ospf area add instance=default-v2 name=backbone area-id=0.0.0.0
/routing ospf interface-template add area=backbone interfaces=eth1
# Apply the same pattern on NET-C, NET-E, and NET-G
```

## 4. Verification & Troubleshooting

**Key Checks:**

- **Network Test:**
  - Verify `Routing > OSPF > Neighbor` shows state **Full**.
  - Run `ping 8.8.8.8` (Google Public DNS) from every router.
  - Run `ping 172.16.1.2` (`NET-B`) from `R-MAIN` and verify peer-to-peer reachability across branches.
- **Check 1:** Are OSPF neighbor states showing **Full**?
- **Check 2:** Can all routers reach `8.8.8.8` via NAT and default route propagation?
- **Check 3:** Can all routers ping each other across the backbone?

## 5. Personal Notes (The Oktanetflow Touch)

- **Difficulty:** Easy
- **Mistake I Made:** The RouterOS configuration itself is straightforward, though testing inside PNETLab can be tricky if the HTML console blocks direct RoMON activation.
- **Related Resources:**
  - [Dynamic Routing](/en/guide/layer-3/dynamic-routing)
