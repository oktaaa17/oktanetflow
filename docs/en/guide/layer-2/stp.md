---
outline: deep
---

# Spanning Tree Protocol (STP) Concept <Badge type="tip" text="beta" />

## Spanning Tree Protocol (STP)

### 1. Concept & Analogy

::: info Quick Definition
STP (Spanning Tree Protocol) is a Layer 2 switch protocol that prevents Ethernet switching loops by logically blocking redundant paths based on bridge priority and path cost.
:::

- **Analogy:** A traffic officer guarding a tollgate on dual parallel highways.

  Imagine two parallel highways linking the same pair of cities. Without temporary gate control, vehicles (Ethernet frames) would circulate endlessly and cause gridlock (*broadcast storm*). STP places a logical barrier on the redundant backup path; if the primary link fails, STP automatically unblocks the backup route to restore connectivity.

- **Key Characteristics:**
  - **Loop Prevention**: Eliminates Layer 2 switching loops and MAC table thrashing.
  - **Root Bridge Election**: Elects a logical reference center switch using the lowest *Bridge Identifier* (BID).

::: info Bridge Identifier Formula
`BID (Bridge Identifier) = (Priority + VLAN ID) : (System MAC Address)`
:::

### 2. BPDU (*Bridge Protocol Data Unit*) Header Anatomy

*Key fields to focus on:*

1. **Root Bridge ID:** BID of the currently elected Root Bridge.
2. **Root Path Cost:** Cumulative link cost from the sending switch to the Root Bridge.
3. **Sender Bridge ID:** BID of the switch transmitting the BPDU frame.
4. **Sender Port ID:** Port identifier of the transmitting interface.
5. **Timers:** Protocol convergence timers (*Hello Time*, *Max Age*, and *Forward Delay*).

### 3. How It Works

How does STP assign port roles across interconnected switches?

```mermaid
graph TD
    Root[Switch A<br><b>ROOT BRIDGE</b><br>Main Network]
    SW2[Switch B<br><b>NON-ROOT</b>]
    SW3[Switch C<br><b>NON-ROOT</b>]

    Root -- "DP  -------------------------  RP" --- SW2
    Root -- "DP  -------------------------  RP" --- SW3
    SW2 -- "DP  -------------------------  NDP (Blocked)" --- SW3

    style Root fill:#28a745,color:#fff,stroke:#1e7e34,stroke-width:2px
    style SW2 fill:#17a2b8,color:#fff,stroke:#117a8b,stroke-width:2px
    style SW3 fill:#6c757d,color:#fff,stroke:#545b62,stroke-width:2px
```

### 4. Network Labs: Implementation & Hands-on

#### Cisco Mastery

- **Cisco**: STP Lab *(coming soon)*.

::: tip Multi-Vendor Labs Coming Soon
Dedicated STP implementation labs across Cisco and additional vendors are currently being authored. Check back soon for updates.
:::

<QuickQuiz topic="stp" />
