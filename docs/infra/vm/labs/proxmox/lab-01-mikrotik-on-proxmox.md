---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan lengkap instalasi MikroTik RouterOS CHR (Cloud Hosted Router) di Proxmox VE beserta konfigurasi disk image dan urutan boot."
  - - meta
    - name: keywords
      content: "MikroTik RouterOS, CHR, Proxmox VE, Virtual Machine, qm importdisk, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Instalasi MikroTik RouterOS CHR di Proxmox - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Cara mengunduh image CHR, mengimpor disk dengan qm importdisk, dan menjalankan MikroTik RouterOS di Proxmox VE."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/vm/labs/proxmox/lab-01-mikrotik-on-proxmox"
---

# Lab 01: Instalasi MikroTik RouterOS CHR di Proxmox

## 1. Prasyarat dan Persiapan Image

### Langkah 1: Prasyarat

- Pastikan server sudah menjalankan [Proxmox VE](https://www.proxmox.com/en/) dengan akses konsol `root`.

### Langkah 2: Unduh & Ekstrak Disk Image CHR

- Salin tautan *Raw disk image* terbaru dari halaman unduhan [MikroTik CHR](https://mikrotik.com/download/chr).

#### Langkah 2.1: Impor Disk Image ke Proxmox

```bash
root@pve01:~# cd /dev/pve
root@pve01:/dev/pve# wget https://download.mikrotik.com/routeros/7.22.1/chr-7.22.1.img.zip
root@pve01:/dev/pve# gunzip -c chr-7.22.1.img.zip > chr-7.22.1.img
root@pve01:/dev/pve# qm importdisk <vmid> <nama-image> <storage>
```

::: info Catatan
Pada antarmuka Proxmox, buat VM baru terlebih dahulu **tanpa disk image** sebelum menjalankan perintah `qm importdisk`.
:::

## 2. Konfigurasi VM di Proxmox

### Langkah 2.1: Penetapan Disk Image

```text
VM > Hardware > Disks > Unused Disk > Attach ke VM (local-vmid-disk-id)
```

### Langkah 2.2: Urutan Boot (*Boot Order*)

```text
VM > Options > Boot Order > Order 1 > local-vmid-disk-id
```

::: tip Tips Konfigurasi
Pastikan disk hasil impor berada di urutan pertama dan hapus centang *bootable* pada perangkat lain yang tidak dipakai.
:::

## 3. Verifikasi

- **Pemeriksaan 1:** Apakah VM MikroTik CHR dapat menyala (*start*) tanpa galat?
- **Pemeriksaan 2:** Apakah RouterOS CHR dapat ditemukan dan diakses melalui Winbox?
