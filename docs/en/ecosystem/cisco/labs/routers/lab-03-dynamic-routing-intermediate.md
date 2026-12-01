---
outline: deep
head:
  - - meta
    - name: description
      content: "Intermediate Cisco Dynamic Routing lab: configuring Multi-Area OSPF with backbone Area 0, wildcard masks, passive interfaces, and cross-area verification."
  - - meta
    - name: keywords
      content: "Cisco Packet Tracer, Dynamic Routing, Multi-Area OSPF, Networking Lab, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 03: Dynamic Routing Intermediate (Multi-Area OSPF) - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Practical guide to Multi-Area OSPF routing on Cisco routers across Area 0, Area 1, Area 2, and Area 3."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/ecosystem/cisco/labs/routers/lab-03-dynamic-routing-intermediate"
---

# Lab 03: Dynamic Routing Intermediate (Multi-Area OSPF)

## 1. High-Level Concept

> **TL;DR:** Dynamic routing enables routers to automatically learn, evaluate, and adapt paths across interconnected networks using protocols such as OSPF without manual static route maintenance.

- **Role:** Layer 3 Packet Routing & Path Determination
- **Standard:** Cisco IOS / RFC Standards (OSPF: RFC 2328, BGP: RFC 4271)
- **Why use it?**
  - Automatically computes optimal paths and adapts to link failures (failover).
  - Eliminates repetitive static route updates in growing multi-area topologies.
  - Unlike Layer 2 switches (which switch frames using MAC tables), routers route IP packets across distinct subnets via routing tables.

## 2. Lab Topology

![Multi-Area OSPF Lab Topology](https://github.com/testing-abc17777/CISCO_UPT_BLK/blob/master/pertemuan-ke-22-senin-17-november-2025/src/assets/Screenshot%202025-12-17%20142839.png?raw=true)

##### AREA-1:

| Device | Interface    | IP Address                   | Role         |
| :----- | :----------- | :--------------------------- | :----------- |
| R-0    | se2/0, fa4/0 | 10.0.0.9/30, 10.0.0.1/30     | Core Router  |
| R-3    | SE2/0, FA0/0 | 10.0.0.10/30, 192.168.1.0/24 | Child Router |
| PC-1   | fa0/0        | 192.168.1.2                  | Client       |

##### AREA-2:

| Device | Interface           | IP Address                             | Role         |
| :----- | :------------------ | :------------------------------------- | :----------- |
| R-1    | se2/0, fa4/0, fa5/0 | 10.0.0.13/30, 10.0.0.2/30, 10.0.0.5/30 | Core Router  |
| R-4    | SE2/0, FA0/0        | 10.0.0.14/30, 192.168.2.0/24           | Child Router |
| PC-2   | fa0/0               | 192.168.2.2                            | Client       |

##### AREA-3:

| Device | Interface    | IP Address                   | Role         |
| :----- | :----------- | :--------------------------- | :----------- |
| R-2    | se2/0, fa4/0 | 10.0.0.6/30, 10.0.0.17/30    | Core Router  |
| R-5    | SE2/0, FA0/0 | 10.0.0.18/30, 192.168.3.0/24 | Child Router |
| PC-3   | fa0/0        | 192.168.3.2                  | Client       |

## 3. Configuration Guide

### Step 1: Base Configuration

Open the Command Prompt on each PC and configure IP parameters:

```bash
PC-1>
C:\>ipconfig 192.168.1.1 255.255.255.0 192.168.1.1
PC-2>
C:\>ipconfig 192.168.2.1 255.255.255.0 192.168.2.1
# Repeat for remaining PCs per the topology table
```

::: details Command Reference
`ipconfig`: Configures the IP address, subnet mask, and default gateway on a network interface.
:::

### Step 2: Protocol Specifics

#### Step 2.1: Router Interface Configuration

- ##### AREA-1

```bash
R-3>
R-3>en
R-3#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-3(config)#interface Serial2/0
R-3(config-if)#ip address 10.0.0.1 255.255.255.252
R-3(config-if)#exit
R-3(config)#interface Fa0/0
R-3(config-if)#ip address 192.168.1.1 255.255.255.0
# Repeat for remaining routers per the topology table
```

- ##### AREA-2

```bash
R-4>
R-4>en
R-4#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-4(config)#interface Serial2/0
R-4(config-if)#ip address 10.0.0.14 255.255.255.252
R-4(config-if)#exit
R-4(config)#interface Fa0/0
R-4(config-if)#ip address 192.168.2.1 255.255.255.0
# Repeat for remaining routers per the topology table
```

- ##### AREA-3

```bash
R-5>
R-5>en
R-5#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-5(config)#interface Serial2/0
R-5(config-if)#ip address 10.0.0.18 255.255.255.252
R-5(config-if)#exit
R-5(config)#interface Fa0/0
R-5(config-if)#ip address 192.168.3.1 255.255.255.0
# Repeat for remaining routers per the topology table
```

::: tip Interface Activation Tip
Run `no shutdown` on every configured interface to ensure links transition to up/up state.
:::

#### Step 2.2: Dynamic Routing Configuration (Multi-Area OSPF)

- ##### AREA-1

```bash
R-3>
R-3>en
R-3#conf t
R-3(config)#router ospf 1
R-3(config-router)#network 10.0.0.8 0.0.0.3 area 1
R-3(config-router)#network 192.168.1.0 0.0.0.255 area 1
R-3(config-router)#passive-interface Fa0/1
R-3(config-router)#exit

R-0>
R-0>en
R-0#conf t
R-0(config)#router ospf 1
R-0(config-router)#network 10.0.0.0 0.0.0.3 area 0
R-0(config-router)#network 10.0.0.8 0.0.0.3 area 1
```

- ##### AREA-2

```bash
R-4>
R-4>en
R-4#conf t
R-4(config)#router ospf 1
R-4(config-router)#network 10.0.0.12 0.0.0.3 area 2
R-4(config-router)#network 192.168.2.0 0.0.0.255 area 2
R-4(config-router)#passive-interface Fa0/1
R-4(config-router)#exit

R-1>
R-1>en
R-1#conf t
R-1(config)#router ospf 1
R-1(config-router)#network 10.0.0.0 0.0.0.3 area 0
R-1(config-router)#network 10.0.0.4 0.0.0.3 area 0
R-1(config-router)#network 10.0.0.12 0.0.0.3 area 2
```

- ##### AREA-3

```bash
R-5>
R-5>en
R-5#conf t
R-5(config)#router ospf 1
R-5(config-router)#network 10.0.0.16 0.0.0.3 area 3
R-5(config-router)#network 192.168.3.0 0.0.0.255 area 3
R-5(config-router)#passive-interface Fa0/1
R-5(config-router)#exit

R-2>
R-2>en
R-2#conf t
R-2(config)#router ospf 1
R-2(config-router)#network 10.0.0.4 0.0.0.3 area 0
R-2(config-router)#network 10.0.0.16 0.0.0.3 area 3
```

::: tip Multi-Area OSPF Notes
Use `network <network_address> <wildcard_mask> area <area_number>` to advertise networks into each area (keeping `area 0` as the backbone), and apply `passive-interface <interface>` on client-facing LAN ports to prevent unnecessary OSPF Hello broadcasts.
:::

## 4. Verification & Troubleshooting

**Key Commands:**

- **Network Test:** `PC1: ping 192.168.3.2`, `PC3: ping 192.168.1.2`
- **Check 1:** Are pings reaching hosts across different OSPF areas?
- **Check 2:** Are pings to local default gateways succeeding?

## 5. Personal Notes (The Oktanetflow Touch)

- **Difficulty:** Medium
- **Mistake I Made:** Multi-area OSPF requires careful wildcard masks and Area 0 backbone planning up front, yet scales dramatically better than static routes when adding new branches.
- **Related Resources:**
  - [Dynamic Routing](/en/guide/layer-3/dynamic-routing)
  - [Lab 02: Dynamic Routing Basic](/en/ecosystem/cisco/labs/routers/lab-02-dynamic-routing-basic)
- **Downloads:**
  <ButtonVue variant="secondary" as="a" class="no-underline!" href="/ecosystem/cisco/labs/routers/assets/lab-dynamic-routing-intermediate/lab-dynamic-routing-intermediate-ospf-multiarea.pkt" download>
  lab-dynamic-routing-intermediate-ospf-multiarea.pkt (Full Config)
  </ButtonVue>
