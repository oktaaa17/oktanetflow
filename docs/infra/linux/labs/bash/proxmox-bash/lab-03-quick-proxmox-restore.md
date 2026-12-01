---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan TUI batch restore VM Proxmox VE menggunakan pve-restore-tui.sh dengan pemilihan tanggal, VMID, target storage, dan shared queue lock."
  - - meta
    - name: keywords
      content: "Proxmox, Proxmox VE, qmrestore, Restore VM, Bash TUI, Backup Restore, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  # Open Graph (Facebook, LinkedIn, Discord)
  - - meta
    - property: "og:title"
      content: "Lab 03: Quick Proxmox Restore - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Panduan TUI batch restore VM Proxmox VE dengan pemilihan tanggal, VMID, target storage, dan shared flock queue lock."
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
      content: "Lab 03: Quick Proxmox Restore - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/lab-03-quick-proxmox-restore"
---

# Lab 03: Bash Scripting Automation

## 1. Bash Quick Proxmox Restore

```bash
bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/pve-restore-tui.sh | tr -d '\r')
```

::: info
Note: Run as root in a Proxmox VE environment with Bash 4.0+ (`qmrestore`, `qm`, and `flock` available). This script provides an interactive TUI to batch-restore QEMU VM backups (`vzdump-qemu-*.vma*`) by backup directory, date, VMID, and target storage using a shared `flock` queue lock and performance telemetry, while keeping restored VMs stopped with `onboot=0`.
:::
