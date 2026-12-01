---
outline: deep
---

# Routing Concepts <Badge type="tip" text="beta" />

## Router

### 1. Concept & Analogy

::: info Quick Definition
A Router is a Layer 3 networking device that forwards IP packets between distinct networks by consulting its routing table.
:::

- **Analogy:** Like a traffic controller at a major highway interchange directing vehicles toward the correct destination ramp.
- **Key Characteristics:**
  - **Routing**: Selects the optimal path across interconnected networks.
  - **NAT (Network Address Translation)**: Maps private internal addresses to public routable addresses.
  - **Bandwidth Management**: Shapes, prioritizes, and queues network traffic.

### 2. IPv4 Header Anatomy

*Key fields to focus on:*

1. **Source Address (32 bits):** IPv4 address of the packet sender.
2. **Destination Address (32 bits):** Target IPv4 address evaluated against longest-prefix matches in the routing table.

### 3. How It Works

How does a router process an incoming IP packet?

```mermaid
graph TD
    A[Incoming Packet] --> B{Check Destination IP}
    B --> C[Consult Routing Table]
    C --> D{Is Route Found?}

    D -- Yes --> E[Determine Next Hop / Interface]
    D -- No --> F{Default Route Set?}

    F -- Yes --> G[Forward to Default Gateway]
    F -- No --> H[Drop Packet & Send ICMP Error]

    E --> I[Update TTL & Re-encapsulate]
    G --> I
    I --> J[Forward Outbound Interface]

    subgraph "Internal Processing"
    C
    D
    F
    end
```

### 4. Network Labs: Implementation & Hands-on

- Continue to [Static Routing](/en/guide/layer-3/static-routing) or [Dynamic Routing](/en/guide/layer-3/dynamic-routing).

::: tip Multi-Vendor Labs Expanding
Hands-on routing labs are already live under [Cisco Mastery](/en/ecosystem/cisco/labs/routers/lab-01-static-routing) and [MikroTik Essentials](/en/ecosystem/mikrotik/labs/routers/lab-01-static-routing), with more vendors on the way.
:::

<QuickQuiz topic="routing" />
