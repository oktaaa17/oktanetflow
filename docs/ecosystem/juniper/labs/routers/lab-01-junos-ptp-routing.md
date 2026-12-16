---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan lengkap Lab 01 Point-to-Point Routing pada Juniper Junos OS (vMX). Pelajari konfigurasi dasar interface loopback, IP point-to-point /30, dan verifikasi konektivitas."
  - - meta
    - name: keywords
      content: "Juniper, Junos OS, vMX, Point-to-Point, Routing, Lab Jaringan, Loopback, Oktanetflow, Belajar Jaringan"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Point-to-Point Routing (Junos OS) - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Tutorial praktis konfigurasi Point-to-Point dasar antar dua router Juniper vMX (vMX-1-Core dan vMX-2-Edge) pada Junos OS."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/ecosystem/juniper/labs/routers/PTP-JUNIPER.jpeg"
  - - meta
    - name: "twitter:card"
      content: "summary_large_image"
  - - meta
    - name: "twitter:title"
      content: "Lab 01: Point-to-Point Routing (Junos OS) - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/ecosystem/juniper/labs/routers/lab-01-junos-ptp-routing"
---

# Lab 01: Point-to-Point Routing (Junos OS)

## 1. Ringkasan Konsep

> **Ringkasan Singkat:** Koneksi _Point-to-Point_ (PtP) menghubungkan dua router secara langsung menggunakan subnet `/30` untuk efisiensi alamat IP, disertai antarmuka _loopback_ (`lo0`) sebagai identitas router.

- **Peran:** Konektivitas Layer 3 _Point-to-Point_ antar Router
- **Perangkat Target:** Juniper vMX (`Junos OS`)
- **Mengapa digunakan?** Subnet `/30` hanya menyediakan dua alamat IP _usable_, sehingga ideal untuk tautan langsung antar dua router tanpa pemborosan IP.

## 2. Topologi Lab

![Topologi Point-to-Point Juniper](/ecosystem/juniper/labs/routers/PTP-JUNIPER.jpeg)

| Perangkat  | Antarmuka | Alamat IP   | Peran       |
| :--------- | :-------- | :---------- | :---------- |
| vMX-1-Core | `lo0.0`   | 1.1.1.1/32  | Loopback    |
| vMX-1-Core | `ge-0/0/0`| 10.0.0.1/30 | Core Router |
| vMX-2-Edge | `lo0.0`   | 2.2.2.2/32  | Loopback    |
| vMX-2-Edge | `ge-0/0/0`| 10.0.0.2/30 | Edge Router |

## 3. Panduan Konfigurasi

### Langkah 1: Konfigurasi `vMX-1-Core`

Masuk ke mode konfigurasi pada `vMX-1-Core`, atur _hostname_, autentikasi _root_, antarmuka `lo0`, dan antarmuka `ge-0/0/0`, lalu simpan dengan `commit`:

```text
configure
set system host-name vMX-1-Core
set system root-authentication plain-text-password
set interfaces lo0 unit 0 family inet address 1.1.1.1/32
set interfaces ge-0/0/0 unit 0 family inet address 10.0.0.1/30
commit
```

### Langkah 2: Konfigurasi `vMX-2-Edge`

Lakukan konfigurasi serupa pada `vMX-2-Edge` dengan alamat IP pasangan pada subnet `10.0.0.0/30`:

```text
configure
set system host-name vMX-2-Edge
set system root-authentication plain-text-password
set interfaces lo0 unit 0 family inet address 2.2.2.2/32
set interfaces ge-0/0/0 unit 0 family inet address 10.0.0.2/30
commit
```

::: details Penjelasan Perintah
- `set system host-name <name>`: Mengatur nama perangkat pada Junos OS.
- `set system root-authentication plain-text-password`: Menetapkan kata sandi _root_ (wajib sebelum `commit` pertama kali).
- `set interfaces <iface> unit 0 family inet address <ip/prefix>`: Menetapkan alamat IPv4 pada unit logis antarmuka.
- `commit`: Menerapkan konfigurasi kandidat (_candidate configuration_) menjadi konfigurasi aktif.
:::

## 4. Verifikasi & Pemecahan Masalah

**Perintah Utama:**

- **Pemeriksaan Antarmuka:** Jalankan `show interfaces terse` pada masing-masing router untuk memastikan `ge-0/0/0` dan `lo0.0` berstatus `up/up`.
- **Uji Konektivitas Jaringan:** Jalankan `ping 10.0.0.2` dari `vMX-1-Core` dan `ping 10.0.0.1` dari `vMX-2-Edge`.
- **Pemeriksaan Tabel Rute:** Jalankan `show route` untuk memastikan rute _direct_ dan _local_ sudah terpasang.

## 5. Catatan Pribadi (Sentuhan Oktanetflow)

- **Tingkat Kesulitan:** Mudah
- **Kesalahan yang Pernah Terjadi:** Lupa mengatur `root-authentication` sebelum menjalankan `commit` pada perangkat vMX baru akan menyebabkan proses commit ditolak oleh Junos OS.
- **Sumber Terkait:**
  - [Dokumentasi Ekosistem Juniper](/ecosystem/juniper/)
- **Unduhan:**
  <ButtonVue variant="secondary" as="a" class="no-underline!" href="/ecosystem/juniper/labs/routers/juniper-ptp-routing.zip" download>
  juniper-ptp-routing.zip (Konfigurasi Lengkap)
  </ButtonVue>
