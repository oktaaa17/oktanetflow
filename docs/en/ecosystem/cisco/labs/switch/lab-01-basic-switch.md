---
outline: deep
head:
  - - meta
    - name: description
      content: "Complete Lab 01 Basic Switch guide using Cisco Packet Tracer. Learn how the MAC address table works, test connectivity, and configure client IP addresses."
  - - meta
    - name: keywords
      content: "Cisco Packet Tracer, Switch Tutorial, Networking Lab, MAC Address Table, Switching Basics, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Basic Switch - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Hands-on tutorial for basic Cisco switch behavior and MAC Address Table verification in Cisco Packet Tracer."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/ecosystem/cisco/labs/switch/topology.png"
  - - meta
    - name: "twitter:card"
      content: "summary_large_image"
  - - meta
    - name: "twitter:title"
      content: "Lab 01: Basic Switch - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/ecosystem/cisco/labs/switch/lab-01-basic-switch"
---

# Lab 01: Basic Switch

## 1. High-Level Concept

> **TL;DR:** A switch interconnects multiple devices within a LAN and forwards Ethernet frames directly to the target port based on learned MAC addresses.

- **Role:** Layer 2 Data Forwarding
- **Standard:** IEEE 802.3 (Ethernet)
- **Why use it?** Fast, scalable, and eliminates shared collision domains found in legacy Hubs.

## 2. Lab Topology

![Basic Switch Topology](/ecosystem/cisco/labs/switch/topology.png)

| Device  | Interface    | IP Address  | Role        |
| :------ | :----------- | :---------- | :---------- |
| Switch0 | fa0/1, fa1/1 | -           | Core Switch |
| PC-1    | fa0/1-fa0    | 192.168.1.1 | Access      |
| PC-2    | fa1/1-fa0    | 192.168.1.2 | Access      |

## 3. Configuration Guide

### Step 1: Base Configuration

Open the Command Prompt on each PC in Cisco Packet Tracer and apply the IP settings:

```bash
PC-1>
C:\>ipconfig 192.168.1.1 255.255.255.252 192.168.1.1
PC-2>
C:\>ipconfig 192.168.1.2 255.255.255.252 192.168.1.1
```

::: details Command Reference
`ipconfig <IP> <Subnet Mask> <Default Gateway>`: Assigns the IP address, subnet mask, and default gateway on a Packet Tracer PC interface.
:::

## 4. Verification & Troubleshooting

**Key Commands:**

- **Network Test:** Run `ping 192.168.1.2` from `PC-1` and `ping 192.168.1.1` from `PC-2`.
- **MAC Address Table Check:**

```bash
Switch>en
Switch#sh mac-addr
          Mac Address Table
-------------------------------------------

Vlan    Mac Address       Type        Ports
----    -----------       --------    -----

   1    0007.ecc7.96d9    DYNAMIC     Fa0/1
   1    00e0.f9d6.d01e    DYNAMIC     Fa1/1
```

- **Check 1:** Do both PCs receive successful ICMP ping replies?
- **Check 2:** Do the learned dynamic MAC addresses appear under ports `Fa0/1` and `Fa1/1`?

## 5. Personal Notes (The Oktanetflow Touch)

- **Difficulty:** Easy
- **Mistake I Made:** Switches only populate the dynamic MAC table after traffic flows. Always run a `ping` between clients before inspecting `show mac-address-table`.
- **Related Resources:**
  - [Switch Concepts](/en/guide/layer-2/switch-concept)
- **Downloads:**
  <ButtonVue variant="secondary" as="a" class="no-underline!" href="/ecosystem/cisco/labs/switch/lab-switch-dasar.pkt" download>
  lab-switch-dasar.pkt (Full Config)
  </ButtonVue>
