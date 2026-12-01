---
outline: deep
head:
  - - meta
    - name: description
      content: "Sequential Proxmox VE VM and LXC backup TUI (pve-backup-tui.sh) with multi-threaded ZSTD compression, ionice throttling, bandwidth limits, and flock queue locking."
  - - meta
    - name: keywords
      content: "Proxmox, Proxmox VE, vzdump, Backup TUI, ZSTD, Bash Scripting, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 04: Quick Proxmox Backup TUI - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Run sequential Proxmox VE VM/LXC backups via an interactive TUI with ZSTD multi-threading, I/O throttling, and shared queue locking."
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
      content: "Lab 04: Quick Proxmox Backup TUI - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/infra/linux/labs/bash/proxmox-bash/lab-04-quick-proxmox-backup-tui"
---

# Lab 04: Quick Proxmox Backup TUI

## 1. Run the Proxmox Backup TUI

```bash
bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/pve-backup-tui.sh | tr -d '\r')
```

::: info Usage Note
Run as `root` on a Proxmox VE node with Bash 4.0+ (`vzdump` and `flock` available). This script provides an interactive TUI to pick backup storage, target QEMU/LXC VMIDs, and performance profiles (backup mode, ZSTD multi-threading, `ionice`, and bandwidth limit), running backups strictly sequentially under a shared `flock` queue lock with throughput telemetry.
:::
