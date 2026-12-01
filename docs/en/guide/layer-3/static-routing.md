---
outline: deep
---

# Static Routing <Badge type="tip" text="beta" />

## Static Routing

### 1. Concept & Analogy

::: info Quick Definition
Static Routing is a manual route configuration method in which an administrator explicitly populates routing table entries. The router does not discover paths dynamically; it forwards packets exclusively along pre-configured paths.
:::

- **Analogy:** Imagine working as a courier in a newly built neighborhood not yet mapped in GPS, carrying a printed rule: *"To reach Block A, always take Jasmine Street."*
- **Key Characteristics:**
  - **Low Resource Utilization**: Minimal CPU and memory overhead because no dynamic routing protocol updates are exchanged.
  - **Fixed Routing**: Deterministic forwarding path unless manually modified by an administrator.

### 2. Static Route Entry Anatomy

*Key components to focus on:*

1. **Network Address:** Destination network identifier (*Network ID*).
2. **Subnet Mask:** Prefix mask defining the scope of the destination subnet.
3. **Next Hop / Exit Interface:** IP address of the next downstream router or outbound interface.

### 3. How It Works

How does Static Routing forward traffic across interconnected routers?

```mermaid
graph LR
    subgraph LAN_A [Network 192.168.1.0/24]
        PC1[PC-A]
    end

    PC1 --- R1[Router A]

    R1 -- "Static Route: 192.168.2.0/24 via 10.10.10.2" --> R2[Router B]

    R2 --- PC2[PC-B]

    subgraph LAN_B [Network 192.168.2.0/24]
        PC2
    end

    style R1 fill:#f96,stroke:#333,stroke-width:2px
    style R2 fill:#f96,stroke:#333,stroke-width:2px
    style LAN_A fill:#e1f5fe,stroke:#01579b
    style LAN_B fill:#e1f5fe,stroke:#01579b
```

### 4. Network Labs: Implementation & Hands-on

- **Cisco**: [Lab 01: Static Routing Basics](/en/ecosystem/cisco/labs/routers/lab-01-static-routing)
- **MikroTik**: [Lab 01: Static Routing Basics](/en/ecosystem/mikrotik/labs/routers/lab-01-static-routing)

::: tip Multi-Vendor Labs Expanding
Additional vendor labs are being prepared. Start practicing today with the Cisco and MikroTik labs linked above.
:::

<QuickQuiz topic="static-routing" />
