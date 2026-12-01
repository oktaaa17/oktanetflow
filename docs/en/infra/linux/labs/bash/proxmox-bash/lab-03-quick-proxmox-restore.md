---
outline: deep
head:
  - - meta
    - name: description
      content: "Interactive Proxmox VE batch VM restore TUI (pve-restore-tui.sh) with date filtering, VMID selection, target storage, and shared flock queue locking."
  - - meta
    - name: keywords
      content: "Proxmox, Proxmox VE, qmrestore, VM Restore, Bash TUI, Backup Restore, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 03: Quick Proxmox Restore (TUI) - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Batch restore Proxmox VE QEMU VM backups interactively by date, VMID, and storage with shared flock serialization."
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
      content: "Lab 03: Quick Proxmox Restore (TUI) - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/infra/linux/labs/bash/proxmox-bash/lab-03-quick-proxmox-restore"
---

# Lab 03: Quick Proxmox Restore (TUI)

## 1. Run the Proxmox Batch Restore TUI

```bash
bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/pve-restore-tui.sh | tr -d '\r')
```

::: info Usage Note
Run as `root` on a Proxmox VE host with Bash 4.0+ (`qmrestore`, `qm`, and `flock` available). This script provides an interactive TUI to batch-restore QEMU VM backups (`vzdump-qemu-*.vma*`) by backup directory, date, VMID, and target storage using a shared `flock` queue lock and throughput telemetry, while keeping restored VMs stopped with `onboot=0`.
:::
