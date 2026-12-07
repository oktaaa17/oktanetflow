---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan TUI pembuat VM Proxmox VE & Cloud-Init menggunakan pve-vm-creator-tui.sh untuk server, desktop Cloud-Init, dan ISO."
  - - meta
    - name: keywords
      content: "Proxmox, Proxmox VE, Cloud-Init, VM Creator, Bash TUI, QCOW2, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 06: Pembuat VM Proxmox TUI - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Jalankan pve-vm-creator-tui.sh untuk membuat VM Server Cloud-Init, Desktop Cloud-Init, atau Desktop ISO di Proxmox VE secara interaktif maupun CLI."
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
      content: "Lab 06: Pembuat VM Proxmox TUI - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/lab-06-quick-proxmox-vm-creator-tui"
---

# Lab 06: Pembuat VM Proxmox TUI

## 1. Jalankan TUI Pembuat VM Proxmox

```bash
bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/pve-vm-creator-tui.sh | tr -d '\r')
```

::: info Catatan Penggunaan
Jalankan sebagai `root` pada lingkungan Proxmox VE dengan Bash 4.0+ (serta utilitas `qm`, `pvesm`, dan `curl`). Skrip ini menyediakan antarmuka TUI interaktif maupun flag CLI (`--profile`, `--os`, `--template`, `--start`, `--dry-run`) untuk membuat VM profil `server`, `desktop-cloudinit` (XFCE/GNOME/KDE + opsional XRDP), dan `desktop-iso` (Linux/Windows dengan OVMF & opsional vTPM 2.0), lengkap dengan cache *cloud image* lokal (`.deb` / RHEL) di `/var/lib/vz/template/cache`, *vendor snippet* Cloud-Init, dan *rollback* otomatis jika terjadi kegagalan.
:::
