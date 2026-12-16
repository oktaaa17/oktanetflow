---
outline: deep
head:
  - - meta
    - name: description
      content: "Complete guide for Lab 01 Point-to-Point Routing on Juniper Junos OS (vMX). Learn basic loopback interface setup, /30 point-to-point IP addressing, and connectivity verification."
  - - meta
    - name: keywords
      content: "Juniper, Junos OS, vMX, Point-to-Point, Routing, Network Lab, Loopback, Oktanetflow, Networking"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Point-to-Point Routing (Junos OS) - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Hands-on tutorial for basic Point-to-Point configuration between two Juniper vMX routers (vMX-1-Core and vMX-2-Edge) on Junos OS."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/ecosystem/juniper/labs/routers/PTP-JUNIPER.jpeg"
  - - meta
    - name: "twitter:card"
      content: "summary_large_image"
  - - meta
    - name: "twitter:title"
      content: "Lab 01: Point-to-Point Routing (Junos OS) - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/ecosystem/juniper/labs/routers/lab-01-junos-ptp-routing"
---

# Lab 01: Point-to-Point Routing (Junos OS)

## 1. Concept Overview

> **Quick Summary:** A _Point-to-Point_ (PtP) connection links two routers directly using a `/30` subnet for IP address efficiency, paired with a _loopback_ interface (`lo0`) as the router identity.

- **Role:** Layer 3 _Point-to-Point_ Connectivity between Routers
- **Target Device:** Juniper vMX (`Junos OS`)
- **Why use it?** A `/30` subnet provides exactly two usable IP addresses, making it ideal for direct router-to-router links without wasting IP space.

## 2. Lab Topology

![Juniper Point-to-Point Topology](/ecosystem/juniper/labs/routers/PTP-JUNIPER.jpeg)

| Device     | Interface | IP Address  | Role        |
| :--------- | :-------- | :---------- | :---------- |
| vMX-1-Core | `lo0.0`   | 1.1.1.1/32  | Loopback    |
| vMX-1-Core | `ge-0/0/0`| 10.0.0.1/30 | Core Router |
| vMX-2-Edge | `lo0.0`   | 2.2.2.2/32  | Loopback    |
| vMX-2-Edge | `ge-0/0/0`| 10.0.0.2/30 | Edge Router |

## 3. Configuration Guide

### Step 1: Configure `vMX-1-Core`

Enter configuration mode on `vMX-1-Core`, set the hostname, root authentication, `lo0` interface, and `ge-0/0/0` interface, then apply with `commit`:

```text
configure
set system host-name vMX-1-Core
set system root-authentication plain-text-password
set interfaces lo0 unit 0 family inet address 1.1.1.1/32
set interfaces ge-0/0/0 unit 0 family inet address 10.0.0.1/30
commit
```

### Step 2: Configure `vMX-2-Edge`

Apply the matching configuration on `vMX-2-Edge` using the peer IP address in the `10.0.0.0/30` subnet:

```text
configure
set system host-name vMX-2-Edge
set system root-authentication plain-text-password
set interfaces lo0 unit 0 family inet address 2.2.2.2/32
set interfaces ge-0/0/0 unit 0 family inet address 10.0.0.2/30
commit
```

::: details Command Breakdown
- `set system host-name <name>`: Sets the device hostname on Junos OS.
- `set system root-authentication plain-text-password`: Configures the root password (required before the initial `commit`).
- `set interfaces <iface> unit 0 family inet address <ip/prefix>`: Assigns an IPv4 address to the logical interface unit.
- `commit`: Applies the candidate configuration as the active configuration.
:::

## 4. Verification & Troubleshooting

**Key Commands:**

- **Interface Check:** Run `show interfaces terse` on each router to confirm `ge-0/0/0` and `lo0.0` are `up/up`.
- **Connectivity Test:** Run `ping 10.0.0.2` from `vMX-1-Core` and `ping 10.0.0.1` from `vMX-2-Edge`.
- **Routing Table Check:** Run `show route` to verify that direct and local routes are installed.

## 5. Personal Notes (Oktanetflow Touch)

- **Difficulty:** Easy
- **Common Pitfall:** Forgetting to set `root-authentication` before running `commit` on a fresh vMX device will cause Junos OS to reject the commit.
- **Related Resources:**
  - [Juniper Ecosystem Docs](/en/ecosystem/juniper/)
- **Download:**
  <ButtonVue variant="secondary" as="a" class="no-underline!" href="/ecosystem/juniper/labs/routers/juniper-ptp-routing.zip" download>
  juniper-ptp-routing.zip (Full Configuration)
  </ButtonVue>
