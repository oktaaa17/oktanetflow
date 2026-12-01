---
outline: deep
head:
  - - meta
    - name: description
      content: "Complete Lab 01 Basic VLAN & Trunking guide using Cisco Packet Tracer. Learn broadcast domain segmentation, access ports, and IEEE 802.1Q trunking."
  - - meta
    - name: keywords
      content: "Cisco Packet Tracer, VLAN Tutorial, Trunking Configuration, Switch Port Access, IEEE 802.1Q, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Basic VLAN & Trunking - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Hands-on tutorial configuring VLANs and IEEE 802.1Q trunking in Cisco Packet Tracer."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/ecosystem/cisco/labs/vlan/lab-vlan-dasar-trunking-topology.png"
  - - meta
    - name: "twitter:card"
      content: "summary_large_image"
  - - meta
    - name: "twitter:title"
      content: "Lab 01: Basic VLAN & Trunking - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/ecosystem/cisco/labs/vlan/lab-01-basic-vlan-trunking"
---

# Lab 01: Basic VLAN & Trunking

## 1. High-Level Concept

> **TL;DR:** VLANs segment a single physical switch fabric into isolated logical broadcast domains.

- **Role:** Layer 2 Data Forwarding
- **Standard:** IEEE 802.1Q
- **Why use it?** Broadcast domain segmentation, logical isolation, enhanced security, and better network performance.

## 2. Lab Topology

![VLAN & Trunking Topology](/ecosystem/cisco/labs/vlan/lab-vlan-dasar-trunking-topology.png)

##### SWITCH-1:

| Device   | Interface    | IP Address  | Role        | VLAN ID    |
| :------- | :----------- | :---------- | :---------- | :--------- |
| Switch-1 | fa0/1, fa3/1 | -           | Core Switch | [10,20,30] |
| PC-1     | fa1/1        | 192.168.1.1 | Access      | 10         |
| PC-2     | fa2/1        | 192.168.1.3 | Access      | 20         |
| PC-3     | fa3/1        | 192.168.1.5 | Access      | 30         |

##### SWITCH-2:

| Device   | Interface    | IP Address  | Role        | VLAN ID    |
| :------- | :----------- | :---------- | :---------- | :--------- |
| Switch-2 | fa0/1, fa3/1 | -           | Core Switch | [10,20,30] |
| PC-1     | fa1/1        | 192.168.1.2 | Access      | 10         |
| PC-2     | fa2/1        | 192.168.1.4 | Access      | 20         |
| PC-3     | fa3/1        | 192.168.1.6 | Access      | 30         |

::: info Addressing Notes
`CIDR:` `/24` by default

`DEFAULT GATEWAY:` `192.168.1.1`
:::

## 3. Configuration Guide

### Step 1: Base Configuration

Open the Command Prompt on each PC and configure IP addressing per the topology table:

```bash
PC-1>
C:\>ipconfig 192.168.1.1 255.255.255.0 192.168.1.1
PC-2>
C:\>ipconfig 192.168.1.2 255.255.255.0 192.168.1.1
# Follow the same pattern for the remaining PCs
```

::: details Command Reference
`ipconfig`: Sets the IP address, subnet mask, and default gateway for a Packet Tracer host interface.
:::

### Step 2: Protocol Specifics

#### Step 2.1: VLAN Creation

```bash
Switch>
Switch>en
Switch#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
Switch(config)#vlan 10
Switch(config-vlan)#name IT-DEPARTMENT
Switch(config-vlan)#ex
Switch(config)#vlan 20
Switch(config-vlan)#name SALES-DEPARTMENT
Switch(config-vlan)#ex
Switch(config)#vlan 30
Switch(config-vlan)#name FINANCE-DEPARTMENT
Switch(config-vlan)#ex
```

::: tip Configuration Tip
Create matching VLAN definitions on each participating switch.
Set `hostname <name>` on every switch for cleaner topology management.
:::

#### Step 2.2: Access Port Assignment

```bash
Switch>
Switch>en
Switch#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
Switch(config)#int fa1/1
Switch(config-if)#switchport access vlan 10
Switch(config-if)#ex
# Repeat for remaining access ports per the topology table
```

#### Step 2.3: Trunk Port Assignment

```bash
Switch>
Switch>en
Switch#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
Switch(config)#int fa0/1
Switch(config-if)#switchport mode trunk
Switch(config-if)#switchport trunk allowed vlan 10,20,30
# Apply the same trunk settings on Switch-2
```

## 4. Verification & Troubleshooting

**Key Commands:**

- **Network Test:**
  - `ping <ip-address>` between hosts inside the **same VLAN ID** should succeed.
  - `ping <ip-address>` between hosts in **different VLAN IDs** should fail (isolated).
- **VLAN Port Verification:**

```bash
Switch(config)#do show vlan brief

VLAN Name                             Status    Ports
---- -------------------------------- --------- -------------------------------
1    default                          active    Fa4/1, Fa5/1
10   IT-DEPARTEMENT                   active    Fa1/1
20   SALES-DEPARTEMENT                active    Fa2/1
29   VLAN0029                         active
30   FINANCE-DEPARTEMENT              active    Fa3/1
1002 fddi-default                     active
1003 token-ring-default               active
1004 fddinet-default                  active
1005 trnet-default                    active
```

- **Check 1:** Do ping results match VLAN isolation rules?
- **Check 2:** Are all VLAN IDs listed and bound to the intended switch ports?

## 5. Personal Notes (The Oktanetflow Touch)

- **Difficulty:** Easy
- **Mistake I Made:** Make sure trunking is configured on both inter-switch links and matching VLANs exist on both switches before testing cross-switch communication.
- **Related Resources:**
  - [VLANs Concepts](/en/guide/layer-2/vlans)
- **Downloads:**
  <ButtonVue variant="secondary" as="a" class="no-underline!" href="/ecosystem/cisco/labs/vlan/lab-vlan-dasar-trunking.pkt" download>
  lab-vlan-dasar-trunking.pkt (Full Config)
  </ButtonVue>
