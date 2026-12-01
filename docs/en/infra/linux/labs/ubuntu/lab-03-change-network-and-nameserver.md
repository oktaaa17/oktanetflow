---
outline: deep
head:
  - - meta
    - name: description
      content: "Practical guide to configuring static Linux network bridges (vmbr0) and DNS nameservers via /etc/network/interfaces and /etc/resolv.conf."
  - - meta
    - name: keywords
      content: "Linux Networking, Network Interfaces, Bridge vmbr0, Nameserver, resolv.conf, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 03: Change Network and Nameserver - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Configure static network bridge interfaces and DNS resolver settings on Debian/Ubuntu servers."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/infra/linux/labs/ubuntu/lab-03-change-network-and-nameserver"
---

# Lab 03: Change Network and Nameserver

## 1. Prerequisites

- `root` access or a user account with `sudo` privileges.
- An active physical network interface (e.g., `eno1`, `ens160`, `eth0`, or `enp0s3`).

## 2. Configure Network and Nameserver

### 2.1 Identify Network Interfaces

List available network interfaces on the host:

```bash
ip link show
# or
ip addr show
```

### 2.2 Configure Network Interfaces (`/etc/network/interfaces`)

```bash
sudo nano /etc/network/interfaces
```

Apply your static configuration (example bridging physical `eno1` into `vmbr0`):

```text
auto lo
iface lo inet loopback

iface eno1 inet manual  # Replace with your active physical port name

auto vmbr0
iface vmbr0 inet static
        address 172.20.0.210/24
        gateway 172.20.0.1
        bridge-ports eno1
        bridge-stp off
        bridge-fd 0
```

### 2.3 Configure DNS Nameserver (`/etc/resolv.conf`)

```bash
sudo nano /etc/resolv.conf
```

Add your DNS resolver entries:

```text
search local
nameserver 8.8.8.8
nameserver 8.8.4.4
```

## 3. Verification and Testing

**Key Command:**

- **Verify Network & Nameserver Config:** `cat /etc/resolv.conf && cat /etc/network/interfaces`
