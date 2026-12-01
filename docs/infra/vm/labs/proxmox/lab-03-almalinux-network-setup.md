---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan konfigurasi alamat IP statis, gateway, dan DNS pada AlmaLinux menggunakan nmtui dan nmcli."
  - - meta
    - name: keywords
      content: "AlmaLinux, Network Setup, nmtui, nmcli, Static IP, Proxmox, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 03: Pengaturan Jaringan AlmaLinux - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Langkah praktis mengatur IP statis dan DNS pada AlmaLinux melalui NetworkManager TUI (nmtui)."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/vm/labs/proxmox/lab-03-almalinux-network-setup"
---

# Lab 03: Pengaturan Jaringan AlmaLinux

## 1. Konfigurasi Jaringan melalui `nmtui`

1. Buka terminal -> jalankan perintah `nmtui`.
2. Pilih **Edit a connection › `<antarmuka>` › Edit...**
3. Tetapkan konfigurasi IPv4 statis:
   ```text
   IP Address  : 192.168.x.x/24
   Gateway     : 192.168.x.1
   DNS Server  : 8.8.8.8
   ```
4. Centang opsi berikut sebelum menyimpan:

- [x] *Automatically connect*
- [x] *Available to all users*

5. Pilih **OK** -> **Back** -> **Quit**.

## 2. Verifikasi & Muat Ulang Koneksi

```bash
nmcli connection reload
nmcli connection up <nama-koneksi>
```
