---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan lengkap Lab 01 Dasar Switch menggunakan Cisco Packet Tracer. Pelajari cara kerja MAC address table, verifikasi ping, dan konfigurasi IP pada PC client."
  - - meta
    - name: keywords
      content: "Cisco Packet Tracer, Tutorial Switch, Lab Jaringan, MAC Address Table, Dasar Jaringan, Oktanetflow, Belajar Jaringan"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Dasar Switch Cisco - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Tutorial praktis konfigurasi switch dasar dan verifikasi MAC Address Table di Cisco Packet Tracer untuk pemula."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/ecosystem/cisco/labs/switch/topology.png"
  - - meta
    - name: "twitter:card"
      content: "summary_large_image"
  - - meta
    - name: "twitter:title"
      content: "Lab 01: Dasar Switch Cisco - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/ecosystem/cisco/labs/switch/lab-01-basic-switch"
---

# Lab 01: Dasar Switch

## 1. Ringkasan Konsep

> **Ringkasan Singkat:** Switch menghubungkan beberapa perangkat dalam satu jaringan lokal (LAN) dan meneruskan frame Ethernet secara tepat ke port tujuan berdasarkan alamat MAC (*MAC Address*).

- **Peran:** Penerusan Data Layer 2 (*Layer 2 Data Forwarding*)
- **Standar:** IEEE 802.3 (Ethernet)
- **Mengapa digunakan?** Efisien, cepat, skalabel, dan mengatasi masalah *collision domain* pada Hub tradisional.

## 2. Topologi Lab

![Topologi Dasar Switch](/ecosystem/cisco/labs/switch/topology.png)

| Perangkat | Antarmuka    | Alamat IP   | Peran       |
| :-------- | :----------- | :---------- | :---------- |
| Switch0   | fa0/1, fa1/1 | -           | Switch Inti |
| PC-1      | fa0/1-fa0    | 192.168.1.1 | Access      |
| PC-2      | fa1/1-fa0    | 192.168.1.2 | Access      |

## 3. Panduan Konfigurasi

### Langkah 1: Konfigurasi Dasar PC

Buka *Command Prompt* pada masing-masing PC di Cisco Packet Tracer dan masukkan perintah berikut:

```bash
PC-1>
C:\>ipconfig 192.168.1.1 255.255.255.252 192.168.1.1
PC-2>
C:\>ipconfig 192.168.1.2 255.255.255.252 192.168.1.1
```

::: details Penjelasan Perintah
`ipconfig <IP> <Subnet Mask> <Default Gateway>`: Mengatur alamat IP, *subnet mask*, dan *default gateway* pada antarmuka jaringan PC di Packet Tracer.
:::

## 4. Verifikasi & Pemecahan Masalah

**Perintah Utama:**

- **Uji Konektivitas Jaringan:** Jalankan `ping 192.168.1.2` dari `PC-1` dan `ping 192.168.1.1` dari `PC-2`.
- **Pemeriksaan Tabel Alamat MAC:**

```bash
Switch>en
Switch#sh mac-addr
          Mac Address Table
-------------------------------------------

Vlan    Mac Address       Type        Ports
----    -----------       --------    -----

   1    0007.ecc7.96d9    DYNAMIC     Fa0/1
   1    00e0.f9d6.d01e    DYNAMIC     Fa1/1
```

- **Pemeriksaan 1:** Apakah koneksi ping antar PC berhasil saling terhubung?
- **Pemeriksaan 2:** Apakah alamat MAC kedua PC muncul dinamis pada port `Fa0/1` dan `Fa1/1`?

## 5. Catatan Pribadi (Sentuhan Oktanetflow)

- **Tingkat Kesulitan:** Mudah
- **Kesalahan yang Pernah Terjadi:** Pada mekanisme *MAC Address Learning*, pastikan untuk melakukan uji `ping` terlebih dahulu sebelum menjalankan `show mac-address-table`, karena switch baru mencatat alamat MAC setelah ada paket yang lewat.
- **Sumber Terkait:**
  - [Konsep Switch](/guide/layer-2/switch-concept)
- **Unduhan:**
  <ButtonVue variant="secondary" as="a" class="no-underline!" href="/ecosystem/cisco/labs/switch/lab-switch-dasar.pkt" download>
  lab-switch-dasar.pkt (Konfigurasi Lengkap)
  </ButtonVue>
