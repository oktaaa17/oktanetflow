---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan TUI sequential backup VM dan LXC Proxmox VE menggunakan pve-backup-tui.sh dengan ZSTD multi-threading, ionice, batas bandwidth, dan flock."
  - - meta
    - name: keywords
      content: "Proxmox, Proxmox VE, vzdump, Backup TUI, ZSTD, Bash Scripting, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 04: Proxmox Backup TUI - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Panduan TUI sequential backup VM dan LXC Proxmox VE dengan ZSTD multi-threading, I/O throttling, dan shared queue lock."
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
      content: "Lab 04: Proxmox Backup TUI - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/lab-04-quick-proxmox-backup-tui"
---

# Lab 04: Proxmox Backup TUI

## 1. Jalankan TUI Sequential Backup Proxmox

```bash
bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/pve-backup-tui.sh | tr -d '\r')
```

::: info Catatan Penggunaan
Jalankan sebagai `root` di lingkungan Proxmox VE dengan Bash 4.0+ (serta `vzdump` dan `flock`). Skrip ini menyediakan antarmuka TUI interaktif untuk memilih *storage* backup, daftar VMID QEMU/LXC target, serta profil performa (mode backup, ZSTD *multi-threading*, `ionice`, dan batas *bandwidth*), lalu menjalankan backup secara berurutan di bawah penguncian antrean `flock` bersama lengkap dengan telemetri *throughput*.
:::
