---
outline: deep
head:
  - - meta
    - name: description
      content: "Complete Lab 02 Basic VLAN Router-on-a-Stick (ROAS) guide using Cisco Packet Tracer for inter-VLAN routing through router sub-interfaces."
  - - meta
    - name: keywords
      content: "Cisco Packet Tracer, VLAN ROAS, Router on a Stick, Sub-Interface, IEEE 802.1Q, Inter-VLAN Routing, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 02: Basic VLAN ROAS - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Hands-on tutorial configuring Router-on-a-Stick (ROAS) inter-VLAN routing in Cisco Packet Tracer."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/ecosystem/cisco/labs/vlan/lab-vlan-roas-assets/ROAS_TOPOLOGY.png"
  - - meta
    - name: "twitter:card"
      content: "summary_large_image"
  - - meta
    - name: "twitter:title"
      content: "Lab 02: Basic VLAN ROAS - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/ecosystem/cisco/labs/vlan/lab-02-vlan-roas"
---

# Lab 02: Basic VLAN ROAS (*Router-on-a-Stick*)

## 1. High-Level Concept

> **TL;DR:** Router-on-a-Stick (ROAS) routes traffic between multiple VLANs across a single physical trunk link using dedicated router sub-interfaces per VLAN.

- **Role:** Inter-VLAN Routing (Layer 2 & Layer 3)
- **Standard:** IEEE 802.1Q
- **Why use it?** Broadcast domain segmentation, logical isolation, stronger security, and router physical port conservation.

## 2. Lab Topology

![VLAN ROAS Topology](/ecosystem/cisco/labs/vlan/lab-vlan-roas-assets/ROAS_TOPOLOGY.png)

##### SWITCH-1:

| Device   | Interface | IP Address | Role                | VLAN ID    |
| :------- | :-------- | :--------- | :------------------ | :--------- |
| Switch-1 | fa0/1     | -          | Core Switch (Trunk) | [10,20,30] |
| PC-1     | fa1/1     | 10.0.0.2   | Access              | 10         |
| PC-2     | fa2/1     | 10.0.0.3   | Access              | 10         |
| PC-3     | fa3/1     | 10.0.0.66  | Access              | 20         |
| PC-4     | eth6/1    | 10.0.0.67  | Access              | 20         |
| PC-5     | eth8/1    | 10.0.0.131 | Access              | 30         |
| PC-6     | eth7/1    | 10.0.0.130 | Access              | 30         |

::: info Addressing Notes
`CIDR:` `/26`

`DEFAULT GATEWAY VLAN 10 Engineering:` `10.0.0.1`

`DEFAULT GATEWAY VLAN 20 HR:` `10.0.0.65`

`DEFAULT GATEWAY VLAN 30 Sales:` `10.0.0.129`

`SUBNET MASK`: `255.255.255.192` (`256 - 64 = 192`)
:::

## 3. Configuration Guide

### Step 1: Base Configuration

Open the Command Prompt on each PC and assign its IP address and matching VLAN gateway:

```bash
PC-1>
C:\>ipconfig 10.0.0.2 255.255.255.192 10.0.0.1
PC-2>
C:\>ipconfig 10.0.0.3 255.255.255.192 10.0.0.1
# Repeat for the remaining hosts per the topology table
```

::: details Command Reference
`ipconfig`: Configures the IP address, subnet mask, and default gateway on a host interface.
:::

### Step 2: Protocol Specifics

#### Step 2.1: VLAN Creation

```bash
Switch>
Switch>en
Switch#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
Switch(config)#vlan 10
Switch(config-vlan)#name Engineering
Switch(config-vlan)#ex
Switch(config)#vlan 20
Switch(config-vlan)#name HR
Switch(config-vlan)#ex
Switch(config)#vlan 30
Switch(config-vlan)#name Sales
Switch(config-vlan)#ex
```

::: tip Configuration Tip
Define each department VLAN and use `hostname <name>` to keep switches cleanly labeled.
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
```

#### Step 2.4: Router Sub-Interfaces Configuration

```bash
Router>
Router>en
Router#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
Router(config)#int fa0/0
Router(config-if)#no shutdown
Router(config-if)#exit
Router(config)#int fa0/0.10
Router(config-subif)#encapsulation dot1Q 10
Router(config-subif)#ip address 10.0.0.1 255.255.255.192
Router(config-subif)#exit
# Repeat for VLAN 20 (.20) and VLAN 30 (.30)
```

## 4. Verification & Troubleshooting

**Key Commands:**

- **Network Test:**
  - `ping <ip-address>` between hosts across VLANs should now succeed via the router sub-interfaces.
- **VLAN Port Verification:**

```bash
Switch(config)#do show vlan brief

VLAN Name                             Status    Ports
---- -------------------------------- --------- -------------------------------
1    default                          active    Fa4/1, Fa5/1, Eth9/1
10   Engineering                      active    Fa1/1, Fa2/1
20   HR                               active    Fa3/1, Eth6/1
30   Sales                            active    Eth7/1, Eth8/1
1002 fddi-default                     active
1003 token-ring-default               active
1004 fddinet-default                  active
1005 trnet-default                    active
```

- **Router Sub-Interfaces Check:**

```bash
Router(config)#do sh ip int brief

-------------------------------------------------------------------------------
Interface              IP-Address      OK? Method Status                Protocol
FastEthernet0/0        unassigned      YES manual up                    up
FastEthernet0/0.10     10.0.0.1        YES manual up                    up
FastEthernet0/0.20     10.0.0.65       YES manual up                    up
FastEthernet0/0.30     10.0.0.129      YES manual up                    up
FastEthernet1/0        unassigned      YES unset  administratively down down
Serial2/0              unassigned      YES unset  administratively down down
Serial3/0              unassigned      YES unset  administratively down down
FastEthernet4/0        unassigned      YES unset  administratively down down
FastEthernet5/0        unassigned      YES unset  administratively down down
```

- **Check 1:** Do cross-VLAN ping tests succeed?
- **Check 2:** Are all VLANs active and bound to their assigned ports?
- **Check 3:** Are all router sub-interfaces showing `up/up`?

## 5. Personal Notes (The Oktanetflow Touch)

- **Difficulty:** Easy
- **Mistake I Made:** ROAS configuration is straightforward, yet subtle connectivity issues occur immediately if a host's default gateway does not match its VLAN sub-interface IP.
- **Related Resources:**
  - [VLANs Concepts](/en/guide/layer-2/vlans)
- **Downloads:**
  <ButtonVue variant="secondary" as="a" class="no-underline!" href="/ecosystem/cisco/labs/vlan/lab-vlan-roas-assets/lab-vlan-dasar-roas.pkt" download>
  lab-vlan-dasar-roas.pkt (Full Config)
  </ButtonVue>
