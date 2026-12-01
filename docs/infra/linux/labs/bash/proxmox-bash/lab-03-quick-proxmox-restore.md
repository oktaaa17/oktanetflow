---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan TUI batch restore VM Proxmox VE menggunakan pve-restore-tui.sh dengan pemilihan tanggal, VMID, target storage, dan shared flock queue lock."
  - - meta
    - name: keywords
      content: "Proxmox, Proxmox VE, qmrestore, Restore VM, Bash TUI, Backup Restore, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 03: Restore Proxmox Cepat (TUI) - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Panduan TUI batch restore VM Proxmox VE dengan pemilihan tanggal, VMID, target storage, dan shared flock queue lock."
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
      content: "Lab 03: Restore Proxmox Cepat (TUI) - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/lab-03-quick-proxmox-restore"
---

# Lab 03: Restore Proxmox Cepat (TUI)

## 1. Jalankan TUI Batch Restore Proxmox

```bash
bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/pve-restore-tui.sh | tr -d '\r')
```

::: info Catatan Penggunaan
Jalankan sebagai `root` pada lingkungan Proxmox VE dengan Bash 4.0+ (serta utilitas `qmrestore`, `qm`, dan `flock`). Skrip ini menyediakan antarmuka TUI interaktif untuk melakukan *batch restore* arsip backup VM QEMU (`vzdump-qemu-*.vma*`) berdasarkan direktori backup, tanggal, VMID, dan *storage* tujuan menggunakan penguncian antrean `flock` bersama serta telemetri performa, sambil mempertahankan kondisi VM hasil restore tetap mati (`onboot=0`).
:::
