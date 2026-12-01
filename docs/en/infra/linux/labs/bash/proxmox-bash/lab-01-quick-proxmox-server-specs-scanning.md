---
outline: deep
head:
  - - meta
    - name: description
      content: "Quick Proxmox VE hardware specification scanner script (pve-hw-scanner.sh) reporting CPU, memory, storage, and network capabilities."
  - - meta
    - name: keywords
      content: "Proxmox VE, Bash Scripting, Server Hardware Scanner, pve-hw-scanner, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Quick Proxmox Server Specs Scanning - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Run pve-hw-scanner.sh to audit CPU, RAM, storage, and network interfaces on a Proxmox host."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/infra/linux/labs/bash/proxmox-bash/lab-01-quick-proxmox-server-specs-scanning"
---

# Lab 01: Quick Proxmox Server Specs Scanning

## 1. Run the Proxmox Server Hardware Scanner

```bash
bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/pve-hw-scanner.sh | tr -d '\r')
```

::: info Usage Note
Run on a Linux/Proxmox VE host with Bash installed. This script inspects and formats CPU, memory, storage, and network interface specifications to quickly assess node virtualization capacity.
:::
