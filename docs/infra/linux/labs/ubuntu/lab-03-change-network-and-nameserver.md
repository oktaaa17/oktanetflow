---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan praktis konfigurasi antarmuka jaringan statis (bridge vmbr0) dan DNS nameserver di Linux melalui /etc/network/interfaces dan /etc/resolv.conf."
  - - meta
    - name: keywords
      content: "Linux Networking, Network Interfaces, Bridge vmbr0, Nameserver, resolv.conf, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 03: Ubah Jaringan & Nameserver - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Cara mengonfigurasi IP statis bridge dan DNS nameserver pada server Linux berbasis Debian/Ubuntu."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/linux/labs/ubuntu/lab-03-change-network-and-nameserver"
---

# Lab 03: Ubah Jaringan & Nameserver

## 1. Prasyarat

- Akses `root` atau akun pengguna dengan hak `sudo`.
- Antarmuka jaringan aktif (misalnya `eno1`, `ens160`, `eth0`, atau `enp0s3`).

## 2. Konfigurasi Jaringan dan Nameserver

### 2.1 Identifikasi Nama Antarmuka Jaringan

Periksa daftar nama antarmuka yang tersedia pada sistem:

```bash
ip link show
# atau
ip addr show
```

### 2.2 Konfigurasi Antarmuka Jaringan (`/etc/network/interfaces`)

```bash
sudo nano /etc/network/interfaces
```

Sesuaikan entri konfigurasi berikut (contoh antarmuka fisik `eno1` dengan *bridge* `vmbr0`):

```text
auto lo
iface lo inet loopback

iface eno1 inet manual  # Sesuaikan dengan nama port fisik yang digunakan

auto vmbr0
iface vmbr0 inet static
        address 172.20.0.210/24
        gateway 172.20.0.1
        bridge-ports eno1
        bridge-stp off
        bridge-fd 0
```

### 2.3 Konfigurasi Nameserver (`/etc/resolv.conf`)

```bash
sudo nano /etc/resolv.conf
```

Tambahkan alamat DNS resolver:

```text
search local
nameserver 8.8.8.8
nameserver 8.8.4.4
```

## 3. Verifikasi dan Pengujian

**Perintah Utama:**

- **Verifikasi Jaringan & Nameserver:** `cat /etc/resolv.conf && cat /etc/network/interfaces`
