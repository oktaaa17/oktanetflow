---
outline: deep
---

# Switch Concept <Badge type="tip" text="beta" />

## Switch

### 1. Concept & Analogy

::: info Quick Definition
A Switch is a Layer 2 networking device that interconnects end devices within a LAN and intelligently forwards frames using MAC addresses.
:::

- **Analogy:** Like a dedicated courier delivering a package straight to an exact recipient address instead of knocking on every door on the street.
- **Key Characteristics:**
  - **MAC Address Learning & Forwarding**: Learns source MAC addresses into a MAC table and forwards frames to the matching outbound port.
  - **Per-Port Collision Domains**: Each switch port isolates traffic into its own collision domain.
  - **Scalable, Widely Used, and Fast**: Hardware-accelerated switching at wire speed.

### 2. Ethernet Frame Header Anatomy

*Key fields to focus on:*

1. **Destination Address (6 bytes):** MAC address of the target device.
2. **Source Address (6 bytes):** MAC address of the sending device.
3. **Preamble (7 bytes):** Synchronization pattern alerting the receiver that an incoming frame is starting.

### 3. How It Works

How does a switch isolate collision domains across connected devices?

```mermaid
graph TD
    %% Global Style
    classDef switch fill:#2d3436,color:#fff,stroke:#000,stroke-width:2px;
    classDef pc fill:#636e72,color:#fff,stroke:#2d3436,stroke-width:1px;
    classDef domain fill:#bd3f32,color:#fff,stroke:#fff,stroke-dasharray: 5 5;

    subgraph Switch_Unit [Network Switch - Layer 2]
        SW((Switch Core))
    end

    %% Collision Domain 1
    subgraph CD1 [Collision Domain 1]
        PC1[PC-A <br/> MAC: 00:AA:11]
    end

    %% Collision Domain 2
    subgraph CD2 [Collision Domain 2]
        PC2[PC-B <br/> MAC: 00:BB:22]
    end

    %% Collision Domain 3
    subgraph CD3 [Collision Domain 3]
        PC3[PC-C <br/> MAC: 00:CC:33]
    end

    %% Connections
    PC1 ---|Port 1| SW
    PC2 ---|Port 2| SW
    PC3 ---|Port 3| SW

    class SW switch;
    class PC1,PC2,PC3 pc;
    class CD1,CD2,CD3 domain;
```

### 4. Network Labs: Implementation & Hands-on

#### Cisco Mastery

- **Cisco**: [Lab 01: Basic Switch](/en/ecosystem/cisco/labs/switch/lab-01-basic-switch).

::: tip Multi-Vendor Support Coming Soon
Additional vendor switch labs are on the roadmap while we expand Cisco Mastery first. Check back later for updates.
:::

<QuickQuiz topic="switch-concept" />
