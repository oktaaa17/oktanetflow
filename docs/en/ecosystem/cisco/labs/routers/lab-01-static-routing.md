---
outline: deep
head:
  - - meta
    - name: description
      content: "Learn Cisco Static Routing basics in Packet Tracer: interface IP configuration, manual static routes, and cross-subnet connectivity verification."
  - - meta
    - name: keywords
      content: "Cisco Packet Tracer, Static Routing, Router Lab, Networking Basics, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Static Routing Basics - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Hands-on tutorial configuring Cisco static routes and verifying end-to-end reachability in Packet Tracer."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/ecosystem/cisco/labs/routers/lab-static-route-basic.png"
  - - meta
    - name: "twitter:card"
      content: "summary_large_image"
  - - meta
    - name: "twitter:title"
      content: "Lab 01: Static Routing Basics - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/ecosystem/cisco/labs/routers/lab-01-static-routing"
---

# Lab 01: Static Routing Basics <Badge type="warning" text="WIP" />

## 1. High-Level Concept <Badge type="warning" text="WIP" />

> **TL;DR:** Static routing forwards packets across networks through explicit routing table entries manually configured by an administrator.

- **Role:** Layer 3 (Network Layer) Packet Forwarding
- **Standard:** Cisco IOS Static IP Routing
- **Why use it?** Predictable, lightweight, and well-suited for small or fixed-path topologies.

## 2. Lab Topology

![Static Routing Topology](/ecosystem/cisco/labs/routers/lab-static-route-basic.png)

| Device | Interface | IP Address  | Role              |
| :----- | :-------- | :---------- | :---------------- |
| R-A    | SE2/0     | 172.168.1.1 | Inter-Router Link |
| R-A    | FA0/0     | 192.168.1.1 | Access Link       |
| R-B    | SE2/0     | 172.168.1.2 | Inter-Router Link |
| R-B    | SE3/0     | 172.168.1.5 | Inter-Router Link |
| R-B    | FA0/0     | 192.168.2.1 | Access Link       |
| R-C    | SE2/0     | 172.168.1.6 | Inter-Router Link |
| R-C    | FA0/0     | 192.168.3.1 | Access Link       |

## 3. Configuration Guide

### Step 1: Base Configuration

Open the Command Prompt on each PC and configure IP parameters matching the topology table:

```bash
PC-1>
C:\>ipconfig 192.168.1.1 255.255.255.0 192.168.1.1
PC-2>
C:\>ipconfig 192.168.2.1 255.255.255.0 192.168.2.1
# Repeat for remaining PCs per the topology table
```

::: details Command Reference
`ipconfig`: Sets the IP address, subnet mask, and default gateway for a network interface.
:::

### Step 2: Protocol Specifics

#### Step 2.1: Router Interface Configuration

```bash
R-A>
R-A>en
R-A#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-A(config)#interface Serial2/0
R-A(config-if)#ip address 172.168.1.1 255.255.255.252
R-A(config-if)#no shutdown
R-A(config-if)#exit
R-A(config)#interface Fa0/0
R-A(config-if)#ip address 192.168.1.1 255.255.255.0
R-A(config-if)#no shutdown
# Repeat for R-B and R-C per the topology table
```

::: tip Interface Activation Tip
Configure every active port and run `no shutdown` after assigning IP addresses so ports come online cleanly.
:::

#### Step 2.2: Static Routing Configuration

```bash
R-A>
R-A>en
R-A#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-A(config)#ip route 192.168.2.0 255.255.255.0 172.168.1.2
R-A(config)#ip route 192.168.3.0 255.255.255.0 172.168.1.2
# Repeat matching static route entries on R-B and R-C
```

::: tip Static Route Syntax
Cisco IOS format: `ip route <destination-network> <destination-mask> <next-hop-gateway>`.
:::

## 4. Verification & Troubleshooting

**Key Commands:**

- **Network Test:** `PC1: ping 192.168.3.2`, `PC3: ping 192.168.1.2`
- **Check 1:** Are pings to remote destination subnets succeeding?
- **Check 2:** Are pings to the local default gateway working?

## 5. Personal Notes (The Oktanetflow Touch)

- **Difficulty:** Easy
- **Mistake I Made:** Static routing is simple at small scale, but becomes error-prone and hard to maintain when routers are frequently added or removed.
- **Related Resources:**
  - [Static Routing](/en/guide/layer-3/static-routing)
- **Downloads:**
  <ButtonVue variant="secondary" as="a" class="no-underline!" href="/ecosystem/cisco/labs/routers/assets/lab-static-routing-basic/lab-static-route.pkt" download>
  lab-static-route.pkt (Full Config)
  </ButtonVue>
