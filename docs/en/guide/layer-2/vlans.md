---
outline: deep
---

# VLANs Concept <Badge type="tip" text="beta" />

## VLANs (*Virtual Local Area Network*)

### 1. Concept & Analogy

::: info Quick Definition
A VLAN (Virtual Local Area Network) is a Layer 2 switching technology that logically segments and isolates networks within the same physical switch hardware.
:::

- **Analogy:** An office divided into separate department rooms.

  Imagine an open-floor office with no partitions. Whenever someone in Department A speaks, every other department hears it. Placing each department in its own room (`VLAN`) keeps conversations isolated to the right group.

- **Key Characteristics:**
  - **Broadcast Domain Segmentation**: Creates an independent broadcast domain per VLAN.
  - **Logical Isolation**: Groups hosts and interfaces by department or security policy rather than physical port proximity.
  - **Enhanced Security & Performance**: Eliminates unnecessary broadcast flooding across unrelated segments.

::: info Note
By default, an unconfigured switch operates as a single broadcast domain. Through frame flooding, broadcast frames propagate out of every active port unless isolated by VLANs.
:::

### 2. IEEE 802.1Q VLAN Tagging Header Anatomy

*Key fields to focus on:*

1. **Tag Protocol Identifier / TPID (2 bytes):** Identifies the Ethernet frame as carrying an IEEE 802.1Q VLAN tag.
2. **Tag Control Information / TCI (2 bytes):** Carries control fields consisting of Priority (PCP), Drop Eligible Indicator (DEI), and VLAN ID (VID).

### 3. How It Works

How does a switch scope broadcast flooding inside VLANs?

```mermaid
graph LR
    classDef switch fill:#2d3436,color:#fff,stroke:#000,stroke-width:2px;
    classDef vlanActive fill:#2ecc71,color:#fff,stroke:#27ae60,stroke-width:2px;
    classDef vlanInactive fill:#2d3436,color:#636e72,stroke:#000,stroke-width:1px,stroke-dasharray: 5 5;
    classDef source fill:#e67e22,color:#fff,stroke:#d35400,stroke-width:3px;

    SRC((Incoming <br/> Broadcast <br/> VLAN 20)) --- SW

    subgraph Cisco_Switch [Layer 2 Switch]
        direction LR
        SW((Switch <br/> Core))

        subgraph G1 [VLAN 20 Segment]
            direction TB
            P_ACT[Ports 1-6 <br/> STATUS: ACTIVE]
        end

        subgraph G2 [VLAN 10 Segment]
            direction TB
            P_BLK[Ports 7-12 <br/> STATUS: ISOLATED]
        end
    end

    SW ===|Forwarding| P_ACT
    SW -.-|Filtered| P_BLK

    class SW switch
    class SRC source
    class P_ACT vlanActive
    class P_BLK vlanInactive

    linkStyle 0 stroke:#e67e22,stroke-width:4px
    linkStyle 1 stroke:#2ecc71,stroke-width:4px
    linkStyle 2 stroke:#000,stroke-width:1px,opacity:0.3
```

### 4. Network Labs: Implementation & Hands-on

#### Multi-Vendor Labs

- **Cisco**: [Lab 01: Basic VLAN & Trunking](/en/ecosystem/cisco/labs/vlan/lab-01-basic-vlan-trunking)
- **MikroTik**: [Lab 01: Basic VLAN & Trunking](/en/ecosystem/mikrotik/labs/vlan/lab-01-basic-vlan-trunking)
- **Juniper**: [Lab 01: Basic VLAN & Trunking](/en/ecosystem/juniper/labs/vlan/lab-01-basic-vlan-trunking)
- **Ruijie**: [Lab 01: Basic VLAN & Trunking](/en/ecosystem/ruijie/labs/vlan/lab-01-basic-vlan-trunking)

::: tip Multi-Vendor Labs Expanding
Additional advanced VLAN labs (such as VTP, QinQ, and Private VLANs) are being added progressively. Check back soon for updates.
:::

<QuickQuiz topic="vlans" />
