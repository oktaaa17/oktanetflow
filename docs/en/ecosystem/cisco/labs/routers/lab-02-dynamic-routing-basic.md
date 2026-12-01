---
outline: deep
head:
  - - meta
    - name: description
      content: "Learn Cisco Dynamic Routing basics in Packet Tracer: configuring RIPv2 and verifying route propagation across routers."
  - - meta
    - name: keywords
      content: "Cisco Packet Tracer, Dynamic Routing, RIPv2, Networking Lab, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 02: Dynamic Routing Basic (RIPv2) - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Hands-on tutorial configuring RIP version 2 and verifying dynamic routing updates in Cisco Packet Tracer."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/ecosystem/cisco/labs/routers/lab-02-dynamic-routing-basic"
---

# Lab 02: Dynamic Routing Basic <Badge type="warning" text="WIP" />

## 1. High-Level Concept <Badge type="warning" text="WIP" />

> **TL;DR:** Dynamic routing allows routers to automatically advertise and learn reachable networks using protocols like RIPv2 without manual per-subnet static routes.

- **Role:** Automated Layer 3 Route Exchange
- **Standard:** RIPv2 (RFC 2453)
- **Why use it?** Simplifies ongoing route management as network segments grow.

## 2. Lab Topology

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

```bash
PC-1>
C:\>ipconfig 192.168.1.1 255.255.255.0 192.168.1.1
PC-2>
C:\>ipconfig 192.168.2.1 255.255.255.0 192.168.2.1
# Repeat for remaining hosts per the topology table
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
Run `no shutdown` on each router port after assigning IP addresses to bring interfaces up.
:::

#### Step 2.2: Dynamic Routing Configuration (RIP)

```bash
R-A>
R-A>en
R-A#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-A(config)#router rip
R-A(config-router)#version 2
R-A(config-router)#no auto-summary
R-A(config-router)#network 192.168.1.0
R-A(config-router)#network 172.168.1.0
# Repeat for R-B and R-C matching their directly connected networks
```

::: tip RIPv2 Notes
Use `version 2` for classless subnetting support (VLSM/CIDR) and `no auto-summary` to prevent automatic classful route summarization.
:::

## 4. Verification & Troubleshooting

**Key Commands:**

- **Network Test:** `PC1: ping 192.168.3.2`, `PC3: ping 192.168.1.2`
- **Check 1:** Are pings to remote subnets succeeding?
- **Check 2:** Are pings to each host's default gateway working?

## 5. Personal Notes (The Oktanetflow Touch)

- **Difficulty:** Medium
- **Mistake I Made:** Dynamic routing takes more upfront protocol setup than static routes, yet saves huge effort whenever routers or subnets are added later.
- **Related Resources:**
  - [Dynamic Routing](/en/guide/layer-3/dynamic-routing)
