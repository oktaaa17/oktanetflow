---
outline: deep
head:
  - - meta
    - name: description
      content: "Cisco Lab 04: Integrating Dynamic Routing (Multi-Area OSPF) with Static Routing via default-information originate in Packet Tracer."
  - - meta
    - name: keywords
      content: "Cisco Packet Tracer, Dynamic Static Routing, OSPF, Static Route, default-information originate, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 04: Dynamic-Static Routing Basic - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Integrate an OSPF core routing domain with static branch networks using default route advertisement."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/ecosystem/cisco/labs/routers/assets/lab-dynamic-static/DYNAMIC_STATIC_IMAGE.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/ecosystem/cisco/labs/routers/lab-04-dynamic-static-routing-basic"
---

# Lab 04: Dynamic-Static Routing Basic

## 1. High-Level Concept

> **TL;DR:** Combining Dynamic Routing (OSPF) with Static Routing lets an OSPF domain reach statically routed branches cleanly via default route advertisement (`default-information originate`).

- **Role:** Layer 3 Packet Forwarding & Routing Domain Integration
- **Standard:** Cisco IOS / RFC 2328 (OSPF) & RFC 4271 (BGP)
- **Why use it?**
  - Dynamic routing adapts automatically across multi-router core links.
  - Static routes keep stub branches lightweight without dynamic protocol chatter.
  - `default-information originate` simplifies cross-domain forwarding compared to full mutual redistribution.

## 2. Lab Topology

![Dynamic-Static Routing Topology](/ecosystem/cisco/labs/routers/assets/lab-dynamic-static/DYNAMIC_STATIC_IMAGE.png)

##### OSPF Routing Domain

- ###### Router-Core:

| Device | Interface           | IP Address                                  | Role        |
| :----- | :------------------ | :------------------------------------------ | :---------- |
| R-MAIN | se2/0, se3/0, se6/0 | 172.20.3.1/30, 172.20.3.5/30, 172.20.3.9/30 | Core Router |

- ###### AREA 1:

| Device | Interface    | IP Address                    | Role         |
| :----- | :----------- | :---------------------------- | :----------- |
| R-1    | se2/0, fa0/0 | 172.20.3.6/30, 192.168.1.1/24 | Child Router |
| PC-1   | fa0/0        | 192.168.1.2                   | Client       |

- ###### AREA 2:

| Device | Interface    | IP Address                     | Role         |
| :----- | :----------- | :----------------------------- | :----------- |
| R-2    | se2/0, fa0/0 | 172.20.3.10/30, 192.168.2.1/24 | Child Router |
| PC-2   | fa0/0        | 192.168.2.2                    | Client       |

##### Static Routing Domain

- ###### Router-Core:

| Device | Interface           | IP Address                                    | Role        |
| :----- | :------------------ | :-------------------------------------------- | :---------- |
| R-MAIN | se2/0, se3/0, se6/0 | 172.20.3.2/30, 172.20.3.13/30, 172.20.3.17/30 | Core Router |

- ###### R-1-Static:

| Device | Interface    | IP Address                     | Role         |
| :----- | :----------- | :----------------------------- | :----------- |
| R-1    | se2/0, fa0/0 | 172.20.3.14/30, 192.168.3.1/24 | Child Router |
| PC-1   | fa0/0        | 192.168.3.2                    | Client       |

- ###### R-2-Static:

| Device | Interface    | IP Address                     | Role         |
| :----- | :----------- | :----------------------------- | :----------- |
| R-2    | se2/0, fa0/0 | 172.20.3.18/30, 192.168.4.1/24 | Child Router |
| PC-2   | fa0/0        | 192.168.4.2                    | Client       |

## 3. Configuration Guide

### Step 1: Base Configuration

```bash
PC-1>
C:\>ipconfig 192.168.1.1 255.255.255.0 192.168.1.1
PC-2>
C:\>ipconfig 192.168.2.1 255.255.255.0 192.168.2.1
# Repeat for remaining PCs per the topology table
```

::: details Command Reference
`ipconfig`: Configures the IP address, subnet mask, and default gateway for a network interface.
:::

### Step 2: Protocol Specifics

#### Step 2.1: Router Port Configuration

- ###### OSPF Side — Router Core:

```bash
R-main>
R-main>en
R-main#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-main(config)#interface Serial2/0
R-main(config-if)#ip address 172.20.3.1 255.255.255.252
R-main(config-if)#exit
R-main(config)#interface Serial3/0
R-main(config-if)#ip address 172.20.3.5 255.255.255.252
# Continue per topology table
```

- ##### AREA-1:

```bash
R-1>
R-1>en
R-1#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-1(config)#interface Serial2/0
R-1(config-if)#ip address 172.20.3.6 255.255.255.252
R-1(config-if)#exit
R-1(config)#interface Fa0/0
R-1(config-if)#ip address 192.168.1.1 255.255.255.0
```

- ##### AREA-2:

```bash
R-2>
R-2>en
R-2#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-2(config)#interface Serial2/0
R-2(config-if)#ip address 172.20.3.10 255.255.255.252
R-2(config-if)#exit
R-2(config)#interface Fa0/0
R-2(config-if)#ip address 192.168.2.1 255.255.255.0
```

- ###### Static Routing Side — Router Core:

```bash
R-main>
R-main>en
R-main#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-main(config)#interface Serial2/0
R-main(config-if)#ip address 172.20.3.2 255.255.255.252
R-main(config-if)#exit
R-main(config)#interface Serial3/0
R-main(config-if)#ip address 172.20.3.13 255.255.255.252
```

- ##### R-1-Static:

```bash
R-1>
R-1>en
R-1#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-1(config)#interface Serial2/0
R-1(config-if)#ip address 172.20.3.14 255.255.255.252
R-1(config-if)#exit
R-1(config)#interface Fa0/0
R-1(config-if)#ip address 192.168.3.1 255.255.255.0
```

- ##### R-2-Static:

```bash
R-2>
R-2>en
R-2#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-2(config)#interface Serial2/0
R-2(config-if)#ip address 172.20.3.18 255.255.255.252
R-2(config-if)#exit
R-2(config)#interface Fa0/0
R-2(config-if)#ip address 192.168.4.1 255.255.255.0
```

::: tip Interface Activation Tip
Run `no shutdown` on every configured interface so ports remain active.
:::

#### Step 2.2: Dynamic Routing Configuration (Multi-Area OSPF)

- ##### Router-core OSPF

```bash
R-main>
R-main>en
R-main#conf t
R-main(config)#router ospf 1
R-main(config)#ip route 0.0.0.0 0.0.0.0 172.20.3.2
R-main(config-router)#network 172.20.3.4 0.0.0.3 area 1
R-main(config-router)#network 172.20.3.8 0.0.0.3 area 2
R-main(config-router)#default-information originate
R-main(config-router)#exit
```

- ##### AREA-1

```bash
R-1>
R-1>en
R-1#conf t
R-1(config)#router ospf 1
R-1(config-router)#network 172.20.3.4 0.0.0.3 area 1
R-1(config-router)#network 192.168.1.0 0.0.0.255 area 1
R-1(config-router)#passive-interface Fa0/0
R-1(config-router)#exit
```

- ##### AREA-2

```bash
R-2>
R-2>en
R-2#conf t
R-2(config)#router ospf 1
R-2(config-router)#network 172.20.3.8 0.0.0.3 area 2
R-2(config-router)#network 192.168.2.0 0.0.0.255 area 2
R-2(config-router)#passive-interface Fa0/0
R-2(config-router)#exit
```

#### Step 2.3: Static Routing Configuration

- ##### Router-core Static

```bash
R-main>
R-main>en
R-main#conf t
R-main(config)#ip route 0.0.0.0 0.0.0.0 172.20.3.1
R-main(config)#ip route 192.168.3.0 255.255.255.0 172.20.3.14
R-main(config)#ip route 192.168.4.0 255.255.255.0 172.20.3.18
R-main(config)#exit
```

- ##### R-1-Static

```bash
R-1>
R-1>en
R-1#conf t
R-1(config)#ip route 0.0.0.0 0.0.0.0 172.20.3.13
R-1(config)#exit
```

- ##### R-2-Static

```bash
R-2>
R-2>en
R-2#conf t
R-2(config)#ip route 0.0.0.0 0.0.0.0 172.20.3.17
R-2(config)#exit
```

::: tip OSPF + Static Integration Tip
`default-information originate` injects the `0.0.0.0/0` default route into OSPF so dynamic-domain routers forward unknown/static branch traffic cleanly via `R-main` without full mutual route redistribution.
:::

## 4. Verification & Troubleshooting

**Key Commands:**

- **Network Test:** `PC1: ping 192.168.4.2`, `PC4: ping 192.168.1.2`
- **Check 1:** Are cross-domain pings between OSPF and Static subnets succeeding?
- **Check 2:** Are local default gateways reachable from every host?

## 5. Personal Notes (The Oktanetflow Touch)

- **Difficulty:** Medium
- **Mistake I Made:** Initially I considered full redistribution across both routing domains, whereas linking the core routers with `default-information originate` is cleaner and minimizes routing table bloat.
- **Related Resources:**
  - [Dynamic Routing](/en/guide/layer-3/dynamic-routing)
  - [Lab 02: Dynamic Routing Basic](/en/ecosystem/cisco/labs/routers/lab-02-dynamic-routing-basic)
  - [Static Routing](/en/guide/layer-3/static-routing)
  - [Lab 01: Static Routing Basics](/en/ecosystem/cisco/labs/routers/lab-01-static-routing)
- **Downloads:**
  <ButtonVue variant="secondary" as="a" class="no-underline!" href="/ecosystem/cisco/labs/routers/assets/lab-dynamic-static/lab-dynamic-static-basic-complete.pkt" download>
  lab-dynamic-static-basic-complete.pkt (Full Config)
  </ButtonVue>
