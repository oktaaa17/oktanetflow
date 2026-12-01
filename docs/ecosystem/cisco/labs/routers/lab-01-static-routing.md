---
outline: deep
head:
  - - meta
    - name: description
      content: "Belajar dasar static routing Cisco Packet Tracer: konfigurasi IP router, penambahan tabel static route manual, dan verifikasi konektivitas antar jaringan."
  - - meta
    - name: keywords
      content: "Cisco Packet Tracer, Static Routing, Lab Router, Jaringan Komputer, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Dasar Static Routing Cisco - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Panduan praktis konfigurasi static routing pada router Cisco menggunakan Cisco Packet Tracer."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/ecosystem/cisco/labs/routers/lab-static-route-basic.png"
  - - meta
    - name: "twitter:card"
      content: "summary_large_image"
  - - meta
    - name: "twitter:title"
      content: "Lab 01: Dasar Static Routing Cisco - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/ecosystem/cisco/labs/routers/lab-01-static-routing"
---

# Lab 01: Dasar Static Routing <Badge type="warning" text="WIP" />

## 1. Ringkasan Konsep <Badge type="warning" text="WIP" />

> **Ringkasan Singkat:** *Static Routing* mengarahkan paket antar jaringan melalui entri tabel routing yang ditetapkan secara manual oleh administrator.

- **Peran:** Penerusan Paket Layer 3 (*Network Layer*)
- **Standar:** Cisco IOS Static IP Routing
- **Mengapa digunakan?** Ringan, deterministik, dan ideal untuk topologi kecil hingga menengah dengan jalur tetap.

## 2. Topologi Lab

![Topologi Static Routing](/ecosystem/cisco/labs/routers/lab-static-route-basic.png)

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

Buka *Command Prompt* pada tiap PC dan masukkan konfigurasi IP sesuai tabel topologi:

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

### Langkah 2: Konfigurasi Router & Rute Statis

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
# Terapkan pola yang sama untuk R-B dan R-C sesuai tabel topologi
```

::: tip Tips Konfigurasi
Konfigurasikan alamat IP pada setiap port aktif.
Gunakan `no shutdown` setelah memberi alamat IP agar antarmuka tidak tetap dalam kondisi *administratively down*.
:::

#### Langkah 2.2: Konfigurasi Static Routing

```bash
R-A>
R-A>en
R-A#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-A(config)#ip route 192.168.2.0 255.255.255.0 172.168.1.2
R-A(config)#ip route 192.168.3.0 255.255.255.0 172.168.1.2
# Terapkan pola yang sama untuk entri rute pada R-B dan R-C
```

::: tip Sintaks Rute Statis
Format perintah Cisco IOS: `ip route <network-id-tujuan> <subnet-mask-tujuan> <next-hop-gateway>`.
:::

## 4. Verifikasi & Pemecahan Masalah

**Perintah Utama:**

- **Uji Konektivitas Jaringan:** `PC1: ping 192.168.3.2`, `PC3: ping 192.168.1.2`
- **Pemeriksaan 1:** Apakah pengujian ping ke jaringan tujuan berhasil?
- **Pemeriksaan 2:** Apakah ping ke *default gateway* lokal berhasil?

## 5. Catatan Pribadi (Sentuhan Oktanetflow)

- **Tingkat Kesulitan:** Mudah
- **Kesalahan yang Pernah Terjadi:** *Static Routing* sederhana untuk skala kecil, tetapi cepat menjadi sulit dikelola apabila node router terus bertambah atau berubah.
- **Sumber Terkait:**
  - [Static Routing](/guide/layer-3/static-routing)
- **Unduhan:**
  <ButtonVue variant="secondary" as="a" class="no-underline!" href="/ecosystem/cisco/labs/routers/assets/lab-static-routing-basic/lab-static-route.pkt" download>
  lab-static-route.pkt (Konfigurasi Lengkap)
  </ButtonVue>
