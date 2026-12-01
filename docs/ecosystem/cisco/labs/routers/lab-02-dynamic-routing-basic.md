---
outline: deep
head:
  - - meta
    - name: description
      content: "Belajar dasar dynamic routing Cisco Packet Tracer: konfigurasi RIPv2 dan verifikasi konektivitas antar router."
  - - meta
    - name: keywords
      content: "Cisco Packet Tracer, Dynamic Routing, RIPv2, Lab Jaringan, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 02: Dasar Dynamic Routing Cisco (RIPv2) - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Panduan praktis konfigurasi RIP versi 2 dan verifikasi rute dinamis di Cisco Packet Tracer."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/ecosystem/cisco/labs/routers/lab-02-dynamic-routing-basic"
---

# Lab 02: Dasar Dynamic Routing <Badge type="warning" text="WIP" />

## 1. Ringkasan Konsep <Badge type="warning" text="WIP" />

> **Ringkasan Singkat:** *Dynamic Routing* memungkinkan router saling bertukar informasi rute secara otomatis menggunakan protokol seperti RIPv2 tanpa entri statis manual pada tiap segmen.

- **Peran:** Pertukaran Rute Layer 3 Otomatis
- **Standar:** RIPv2 (RFC 2453)
- **Mengapa digunakan?** Mempermudah pengelolaan rute otomatis ketika jaringan berkembang.

## 2. Topologi Lab

| Perangkat | Antarmuka | Alamat IP   | Peran              |
| :-------- | :-------- | :---------- | :----------------- |
| R-A       | SE2/0     | 172.168.1.1 | Link Antar Router  |
| R-A       | FA0/0     | 192.168.1.1 | Link Akses LAN     |
| R-B       | SE2/0     | 172.168.1.2 | Link Antar Router  |
| R-B       | SE3/0     | 172.168.1.5 | Link Antar Router  |
| R-B       | FA0/0     | 192.168.2.1 | Link Akses LAN     |
| R-C       | SE2/0     | 172.168.1.6 | Link Antar Router  |
| R-C       | FA0/0     | 192.168.3.1 | Link Akses LAN     |

## 3. Panduan Konfigurasi

### Langkah 1: Konfigurasi Dasar PC

```bash
PC-1>
C:\>ipconfig 192.168.1.1 255.255.255.0 192.168.1.1
PC-2>
C:\>ipconfig 192.168.2.1 255.255.255.0 192.168.2.1
# Lanjutkan pola yang sama sesuai tabel topologi di atas
```

::: details Penjelasan Perintah
`ipconfig`: Mengatur alamat IP, *subnet mask*, dan *default gateway* pada antarmuka jaringan PC.
:::

### Langkah 2: Konfigurasi Router & Protokol RIPv2

#### Langkah 2.1: Konfigurasi Port Router

```bash
R-A>
R-A>en
R-A#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-A(config)#interface Serial2/0
R-A(config-if)#ip address 172.168.1.1 255.255.255.252
R-A(config-if)#no shutdown
R-A(config-if)#exit
R-A(config)#interface Fa0/0
R-A(config-if)#ip address 192.168.1.1 255.255.255.0
R-A(config-if)#no shutdown
# Terapkan pola yang sama untuk R-B dan R-C
```

::: tip Tips Konfigurasi
Gunakan `no shutdown` pada setiap antarmuka router setelah menetapkan alamat IP agar port langsung aktif.
:::

#### Langkah 2.2: Konfigurasi Dynamic Routing (RIP)

```bash
R-A>
R-A>en
R-A#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-A(config)#router rip
R-A(config-router)#version 2
R-A(config-router)#no auto-summary
R-A(config-router)#network 192.168.1.0
R-A(config-router)#network 172.168.1.0
# Terapkan pola yang sama pada R-B dan R-C sesuai jaringan masing-masing
```

::: tip Catatan RIPv2
Gunakan `version 2` agar mendukung *classless routing* (VLSM/CIDR) serta `no auto-summary` untuk mencegah penggabungan rute classful secara otomatis.
:::

## 4. Verifikasi & Pemecahan Masalah

**Perintah Utama:**

- **Uji Konektivitas Jaringan:** `PC1: ping 192.168.3.2`, `PC3: ping 192.168.1.2`
- **Pemeriksaan 1:** Apakah pengujian ping antar jaringan tujuan berhasil?
- **Pemeriksaan 2:** Apakah pengujian ping menuju *default gateway* berhasil?

## 5. Catatan Pribadi (Sentuhan Oktanetflow)

- **Tingkat Kesulitan:** Menengah
- **Kesalahan yang Pernah Terjadi:** *Dynamic Routing* memiliki konfigurasi awal yang lebih kompleks dibanding *Static Routing*, tetapi jauh lebih mudah dikelola saat perangkat terus bertambah atau berubah.
- **Sumber Terkait:**
  - [Dynamic Routing](/guide/layer-3/dynamic-routing)
