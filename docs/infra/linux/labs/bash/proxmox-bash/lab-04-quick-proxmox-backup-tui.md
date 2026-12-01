---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan TUI sequential backup VM dan LXC Proxmox VE menggunakan pve-backup-tui.sh dengan ZSTD multi-threading, ionice, bandwidth limit, dan flock."
  - - meta
    - name: keywords
      content: "Proxmox, Proxmox VE, vzdump, Backup TUI, ZSTD, Bash Scripting, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  # Open Graph (Facebook, LinkedIn, Discord)
  - - meta
    - property: "og:title"
      content: "Lab 04: Quick Proxmox Backup TUI - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Panduan TUI sequential backup VM dan LXC Proxmox VE dengan ZSTD multi-threading, I/O throttling, dan shared queue lock."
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
      content: "Lab 04: Quick Proxmox Backup TUI - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/lab-04-quick-proxmox-backup-tui"
---

# Lab 04: Bash Scripting Automation

## 1. Bash Quick Proxmox Backup TUI

```bash
bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/pve-backup-tui.sh | tr -d '\r')
```

::: info
Note: Run as root in a Proxmox VE environment with Bash 4.0+ (`vzdump` and `flock` available). This script provides an interactive TUI to select backup storage, target QEMU/LXC VMIDs, and performance profiles (mode, ZSTD multi-threading, `ionice`, and bandwidth limit), executing backups strictly sequentially under a shared `flock` queue lock with throughput telemetry.
:::
