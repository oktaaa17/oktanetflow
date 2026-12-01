---
outline: deep
head:
  - - meta
    - name: description
      content: "Belajar dasar static routing MikroTik: konfigurasi IP gateway statis di RouterOS serta verifikasi konektivitas antar-router dan PNETLab."
  - - meta
    - name: keywords
      content: "MikroTik, Static Routing, RouterOS, PNETLab, Lab Jaringan, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Dasar Static Routing MikroTik - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Panduan praktis konfigurasi static routing pada MikroTik RouterOS dan unduhan lab PNETLab."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/ecosystem/mikrotik/labs/routers/lab-static-route.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/ecosystem/mikrotik/labs/routers/lab-01-static-routing"
---

# Lab 01: Dasar Static Routing <Badge type="warning" text="WIP" />

## 1. Ringkasan Konsep

> **Ringkasan Singkat:** *Static Routing* pada MikroTik RouterOS mengarahkan paket jaringan ke *gateway* tertentu secara manual menggunakan perintah `/ip route add`.

- **Peran:** Penerusan Paket Layer 3
- **Standar:** MikroTik RouterOS Static Route
- **Mengapa digunakan?** Sederhana, ringan, dan cocok untuk jalur uplink tunggal atau topologi statis.

## 2. Topologi Lab

![Topologi Static Routing MikroTik](/ecosystem/mikrotik/labs/routers/lab-static-route.png)

| Perangkat | Antarmuka | Alamat IP       | Peran |
| :-------- | :-------- | :-------------- | :---- |
| R-1       | ETH1      | 192.168.197.147 | NAT   |
| R-2       | ETH1      | 192.168.197.146 | NAT   |
| R-3       | ETH1      | 192.168.197.145 | NAT   |

## 3. Panduan Konfigurasi

### Langkah 1: Konfigurasi Rute Statis Dasar

Buka terminal RouterOS (atau Winbox Terminal) lalu tambahkan rute statis menuju *gateway*:

```bash
/ip route add dst-address=0.0.0.0/0 gateway=192.168.197.2
```

::: info Catatan Subnet di PNETLab
Apabila seluruh node berada di subnet NAT yang sama pada PNETLab, rute *default* (`0.0.0.0/0`) diarahkan ke alamat gateway subnet tersebut (`192.168.197.2`).
Jika Anda menggunakan subnet berbeda per segmen, sesuaikan `dst-address` dengan alamat jaringan tujuan (misalnya subnet point-to-point `/30`) dan arahkan ke *gateway* masing-masing.
:::

## 4. Verifikasi & Pemecahan Masalah

**Perintah Utama:**

- **Uji Konektivitas Jaringan:** `R1: ping 192.168.197.145`, `R1: ping 192.168.197.2`
- **Pemeriksaan 1:** Apakah ping ke router tujuan berhasil?
- **Pemeriksaan 2:** Apakah ping ke *default gateway* berhasil?

## 5. Catatan Pribadi (Sentuhan Oktanetflow)

- **Tingkat Kesulitan:** Mudah
- **Kesalahan yang Pernah Terjadi:** MikroTik menyediakan antarmuka Winbox yang sangat membantu pemula memahami tabel routing dibanding konfigurasi CLI murni.
- **Sumber Terkait:**
  - [Static Routing](/guide/layer-3/static-routing)
- **Unduhan:**
  <ButtonVue variant="secondary" as="a" class="no-underline!" href="/ecosystem/mikrotik/labs/routers/STATIC_ROUTE.unl" download>
  STATIC_ROUTE.unl (Konfigurasi Lengkap)
  </ButtonVue>
