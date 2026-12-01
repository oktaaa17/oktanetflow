---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan pemindaian cepat spesifikasi perangkat keras server Proxmox VE (CPU, memori, penyimpanan, dan jaringan) menggunakan pve-hw-scanner.sh."
  - - meta
    - name: keywords
      content: "Proxmox VE, Bash Scripting, Pemindaian Server, pve-hw-scanner, Spesifikasi Hardware, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Pemindaian Spesifikasi Server Proxmox - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Jalankan pve-hw-scanner.sh untuk menginspeksi informasi CPU, RAM, disk, dan antarmuka jaringan host Proxmox VE."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/lab-01-quick-proxmox-server-specs-scanning"
---

# Lab 01: Pemindaian Spesifikasi Server Proxmox

## 1. Jalankan Skrip Pemindai Perangkat Keras Proxmox

```bash
pve:
bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/pve-hw-scanner.sh | tr -d '\r')

deb:
bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/hw-scanner-deb-v2.sh | tr -d '\r')

rhel:
bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/hw-scanner-rhel-v2.sh | tr -d '\r')

```

::: info Catatan Penggunaan
Jalankan di lingkungan Linux Proxmox VE yang memiliki Bash terpasang. Skrip ini akan memindai dan menampilkan rincian spesifikasi server Proxmox, meliputi informasi CPU, memori (RAM), kapasitas penyimpanan, serta antarmuka jaringan untuk mempercepat asesmen kapabilitas host virtualisasi.
:::
