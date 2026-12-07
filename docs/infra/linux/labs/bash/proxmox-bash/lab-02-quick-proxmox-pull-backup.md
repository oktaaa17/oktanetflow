---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan menarik berkas backup VM/CT terbaru dari server Proxmox VE secara cepat menggunakan pve-pull-backup.sh."
  - - meta
    - name: keywords
      content: "Proxmox VE, Pull Backup, Bash Scripting, pve-pull-backup, Migrasi VM, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 02: Pull Backup Proxmox Cepat - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Ambil arsip backup terbaru dari node Proxmox VE dengan cepat untuk keperluan pemulihan maupun migrasi."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/lab-02-quick-proxmox-pull-backup"
---

# Lab 02: Pull Backup Proxmox Cepat

## 1. Jalankan Skrip Pull Backup Proxmox

```bash
bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/pve-pull-backup.sh | tr -d '\r')
```

::: info Catatan Penggunaan
Jalankan di lingkungan Proxmox VE berbasis Linux dengan Bash terpasang. Skrip ini membantu mengambil berkas *backup* terbaru dari server Proxmox secara cepat untuk kebutuhan pemulihan (*restore*) atau migrasi node.
:::
