---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan konfigurasi jaringan iDRAC dan instalasi Proxmox VE melalui Virtual Media pada server Dell PowerEdge R620/R630."
  - - meta
    - name: keywords
      content: "Dell R620, Dell R630, iDRAC, Proxmox VE, Bare-Metal Server, Virtual Media, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Pengaturan Jaringan & Proxmox (Dell R620/R630) - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Langkah konfigurasi IP iDRAC dan instalasi Proxmox VE via Virtual Media pada server Dell PowerEdge."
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
      content: "Lab 01: Pengaturan Jaringan & Proxmox (Dell R620/R630) - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/server/labs/dell-r620-r630/lab-01-quick-setup-network-and-proxmox"
---

# Lab 01: Pengaturan Jaringan iDRAC & Proxmox

## 1. Pengaturan Jaringan iDRAC

1. Nyalakan server -> tekan **F2** saat POST -> masuk ke *System Setup*.
2. Buka menu **iDRAC Settings › Network › IPv4 Settings**.
3. Tetapkan alamat IP statis:
   ```text
   IP Address  : 192.168.x.x
   Subnet Mask : 255.255.255.0
   Gateway     : 192.168.x.1
   ```
4. Terapkan perubahan (*Apply*) -> mulai ulang (*reboot*) -> akses antarmuka web di `https://<idrac-ip>`.

> Kredensial bawaan: `root / calvin` — segera ubah kata sandi setelah login pertama.

---

## 2. Instalasi Proxmox melalui Virtual Media iDRAC

1. Buka **Virtual Console › Virtual Media › Connect Virtual Media**.
2. Kaitkan berkas `.iso` Proxmox melalui menu **Map CD/DVD**.
3. Atur **Next Boot › Virtual CD/DVD/ISO** (mode *one-shot*, bukan permanen).
4. Mulai ulang server -> tekan **F11** -> pilih **Virtual Optical Drive**.
5. Ikuti panduan instalasi -> tetapkan IP manajemen, *gateway*, dan DNS -> *reboot*.

> Gunakan mode *one-shot boot* agar server tidak melakukan *boot* ulang ke ISO setelah instalasi selesai.

---

## 3. Penyiapan VM Ubuntu Cloud di Proxmox

Lanjutkan ke panduan [Setup VM Ubuntu Cloud di Proxmox](/infra/vm/labs/proxmox/lab-02-ubuntu-cloud-on-proxmox).

---

## 4. Verifikasi

- [ ] Antarmuka iDRAC dapat diakses melalui `https://<idrac-ip>`
- [ ] Antarmuka web Proxmox dapat diakses melalui `https://<proxmox-ip>:8006`
- [ ] VM dapat berjalan tanpa galat
- [ ] Koneksi SSH ke server Ubuntu berjalan lancar
