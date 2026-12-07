---
outline: deep
head:
  - - meta
    - name: description
      content: "Interactive Proxmox VE VM and Cloud-Init creator TUI/CLI script (pve-vm-creator-tui.sh) supporting server, Cloud-Init desktop, and ISO workflows."
  - - meta
    - name: keywords
      content: "Proxmox, Proxmox VE, Cloud-Init, VM Creator, Bash TUI, QCOW2, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 06: Quick Proxmox VM Creator TUI - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Run pve-vm-creator-tui.sh to provision Cloud-Init server, Cloud-Init desktop, or ISO desktop VMs on Proxmox VE."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - meta
    - name: "twitter:card"
      content: "summary_large_image"
  - - meta
    - name: "twitter:title"
      content: "Lab 06: Quick Proxmox VM Creator TUI - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/infra/linux/labs/bash/proxmox-bash/lab-06-quick-proxmox-vm-creator-tui"
---

# Lab 06: Quick Proxmox VM Creator TUI

## 1. Run the Proxmox VM Creator TUI

```bash
bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/pve-vm-creator-tui.sh | tr -d '\r')
```

::: info Usage Note
Run as `root` on a Proxmox VE host with Bash 4.0+, `qm`, `pvesm`, and `curl` installed. This script provides an interactive TUI and CLI flags (`--profile`, `--os`, `--template`, `--start`, `--dry-run`) to provision `server`, `desktop-cloudinit` (XFCE/GNOME/KDE + optional XRDP), and `desktop-iso` (Linux/Windows with OVMF & optional vTPM 2.0) VMs, complete with local `.deb`/RHEL cloud-image caching in `/var/lib/vz/template/cache`, Cloud-Init vendor snippets, and transactional rollback on failure.
:::
