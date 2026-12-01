---
outline: deep
head:
  - - meta
    - name: description
      content: "Belajar dasar dynamic routing MikroTik: konfigurasi protokol RIP pada RouterOS dan verifikasi konektivitas antar-router."
  - - meta
    - name: keywords
      content: "MikroTik, Dynamic Routing, RIP, RouterOS, Lab Jaringan, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 02: Dasar Dynamic Routing MikroTik (RIP) - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Panduan praktis konfigurasi RIP dan iklan jaringan otomatis di MikroTik RouterOS."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/ecosystem/mikrotik/labs/routers/lab-02-dynamic-routing-basic"
---

# Lab 02: Dasar Dynamic Routing <Badge type="warning" text="WIP" />

## 1. Ringkasan Konsep

> **Ringkasan Singkat:** *Dynamic Routing* dengan RIP pada MikroTik RouterOS memungkinkan router mengumumkan serta mempelajari prefiks jaringan dari router tetangga secara otomatis.

- **Peran:** Pertukaran Rute Layer 3 Otomatis
- **Standar:** RIP (RFC 2453)
- **Mengapa digunakan?** Menghilangkan kebutuhan penulisan rute statis manual di setiap router saat jaringan terus bertumbuh.

## 2. Topologi Lab

| Perangkat | Antarmuka | Alamat IP       | Peran |
| :-------- | :-------- | :-------------- | :---- |
| R-1       | ETH1      | 192.168.197.147 | NAT   |
| R-2       | ETH1      | 192.168.197.146 | NAT   |
| R-3       | ETH1      | 192.168.197.145 | NAT   |

## 3. Panduan Konfigurasi

### Langkah 1: Konfigurasi Dasar Rute Gateway

Tambahkan rute *gateway* dasar apabila router berada pada topologi lab bersama:

```bash
/ip route add dst-address=0.0.0.0/0 gateway=192.168.197.2
```

::: info Catatan Topologi PNETLab
Apabila menggunakan subnet lab yang berbeda per link, sesuaikan alamat tujuan dan *gateway* menggunakan prefix `/30` untuk masing-masing tautan antar-router.
:::

### Langkah 2: Konfigurasi Dynamic Routing (RIP)

#### Langkah 2.1: Aktifkan Antarmuka & Jaringan RIP

```bash
/routing rip add interface=ether1
/routing rip neighbor add address=192.168.197.0/24
/routing rip network add network=192.168.197.0/24
```

::: tip Tips Konfigurasi RIP
Aktifkan RIP pada antarmuka yang terhubung ke router tetangga dan pastikan seluruh blok jaringan yang ingin dibagikan sudah terdaftar di `/routing rip network`.
:::

## 4. Verifikasi & Pemecahan Masalah

**Perintah Utama:**

- **Uji Konektivitas Jaringan:** `R1: ping 192.168.197.145`, `R1: ping 192.168.197.2`
- **Pemeriksaan 1:** Apakah pengujian ping menuju router tujuan berhasil?
- **Pemeriksaan 2:** Apakah pengujian ping menuju *default gateway* berhasil?

## 5. Catatan Pribadi (Sentuhan Oktanetflow)

- **Tingkat Kesulitan:** Menengah
- **Kesalahan yang Pernah Terjadi:** *Dynamic Routing* memerlukan deklarasi *network* yang tepat di setiap router agar pertukaran informasi rute berjalan lancar.
- **Sumber Terkait:**
  - [Dynamic Routing](/guide/layer-3/dynamic-routing)
