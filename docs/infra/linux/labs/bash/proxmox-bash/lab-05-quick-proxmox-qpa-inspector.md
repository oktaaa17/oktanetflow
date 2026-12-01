---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan inspeksi dinamis VM dan QEMU Guest Agent (QGA) pada Proxmox VE untuk guest Linux dan Windows menggunakan pve-qpa-inspector.sh."
  - - meta
    - name: keywords
      content: "Proxmox, Proxmox VE, QEMU Guest Agent, QGA, VM Inspector, Bash TUI, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  # Open Graph (Facebook, LinkedIn, Discord)
  - - meta
    - property: "og:title"
      content: "Lab 05: Quick Proxmox QPA Inspector - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Panduan inspeksi dinamis VM dan QEMU Guest Agent (QGA) pada Proxmox VE untuk guest Linux dan Windows secara paralel."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  # Twitter Card
  - - meta
    - name: "twitter:card"
      content: "summary_large_image"
  - - meta
    - name: "twitter:title"
      content: "Lab 05: Quick Proxmox QPA Inspector - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/lab-05-quick-proxmox-qpa-inspector"
---

# Lab 05: Bash Scripting Automation

## 1. Bash Quick Proxmox QPA Inspector

```bash
bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/pve-qpa-inspector.sh | tr -d '\r')
```

::: info
Note: Run as root in a Proxmox VE environment with Bash 4.0+, `qm`, and `python3` installed. This script inspects QEMU VMs and QEMU Guest Agent (QGA) status across Linux and Windows guests in parallel, collecting hypervisor configuration, OS/runtime details, network interfaces, routing/DNS, and mounted filesystem usage via interactive TUI or CLI flags (`--all`, `--running`, `--json`, `--export`).
:::
