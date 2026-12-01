---
outline: deep
---

# Dynamic Routing <Badge type="tip" text="beta" />

## Dynamic Routing

### 1. Concept & Analogy

::: info Quick Definition
Dynamic Routing allows routers to automatically compute optimal paths by exchanging topology updates with neighboring routers. Protocols such as OSPF or EIGRP automatically reconverge when links fail or topologies change.
:::

- **Analogy:** Like real-time GPS navigation; whenever a road closes, the system automatically recalculates an alternate route to your destination.
- **Key Characteristics:**
  - **Scalability**: Scales cleanly across complex multi-router topologies without tedious manual route edits.
  - **Adaptability**: Automatically detects topology changes and triggers fast failover convergence.

### 2. Routing Information Anatomy

*Key components to focus on:*

1. **Router ID:** Unique identifier representing each router participating in the routing protocol.
2. **Metric / Cost:** Path selection value used to rank and choose the shortest route.
3. **Adjacency / Neighbor Table:** Active table tracking verified neighbor routers exchanging protocol updates.

### 3. How It Works

How do routers exchange dynamic routing updates?

```mermaid
graph TD
    R1((Router 1)) <-->|OSPF Hello| R2((Router 2))
    R2 <-->|OSPF Hello| R3((Router 3))
    R3 <-->|OSPF Hello| R1

    subgraph "Information Exchange"
    R1 -.->|Route Update| R2
    R2 -.->|Route Update| R3
    R3 -.->|Route Update| R1
    end

    style R1 fill:#4CAF50,stroke:#333,color:#fff
    style R2 fill:#4CAF50,stroke:#333,color:#fff
    style R3 fill:#4CAF50,stroke:#333,color:#fff
```

### 4. Network Labs: Implementation & Hands-on

- **Cisco**: [Lab 02: Dynamic Routing Basic](/en/ecosystem/cisco/labs/routers/lab-02-dynamic-routing-basic) & [Lab 03: Dynamic Routing Intermediate (Multi-Area OSPF)](/en/ecosystem/cisco/labs/routers/lab-03-dynamic-routing-intermediate)
- **MikroTik**: [Lab 02: Dynamic Routing Basic](/en/ecosystem/mikrotik/labs/routers/lab-02-dynamic-routing-basic)

::: tip Multi-Vendor Labs Expanding
Additional dynamic routing labs across more vendors are being added regularly. Explore the Cisco and MikroTik labs above to get started.
:::

<QuickQuiz topic="dynamic-routing" />
