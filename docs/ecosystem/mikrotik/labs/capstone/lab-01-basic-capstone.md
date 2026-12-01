---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan lengkap Lab 01 Dasar Capstone menggunakan MikroTik RouterOS. Pelajari OSPF, NAT, DNS, dan Simple Queue melalui Winbox 4.0."
  - - meta
    - name: keywords
      content: "MikroTik RouterOS, Tutorial Capstone, Konfigurasi OSPF, Konfigurasi NAT, Konfigurasi DNS, Jaringan Komputer, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: MikroTik Dasar Capstone - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Tutorial praktis konfigurasi OSPF, NAT, dan DNS di MikroTik RouterOS untuk pemula."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/ecosystem/mikrotik/labs/capstone/MIKROTIK_DASAR_TOPOLOGY.png"
  - - meta
    - name: "twitter:card"
      content: "summary_large_image"
  - - meta
    - name: "twitter:title"
      content: "Lab 01: MikroTik Dasar Capstone - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/ecosystem/mikrotik/labs/capstone/lab-01-basic-capstone"
---

# Lab 01: MikroTik Dasar Capstone (OSPF, NAT, DNS) via Winbox 4.0 <Badge type="warning" text="wip" />

## 1. Ringkasan Konsep

> **Ringkasan Singkat:** Integrasi MikroTik RouterOS menggunakan OSPF, NAT, DNS, dan Simple Queue dalam satu skenario jaringan terpadu.

- **Peran:** Protokol Routing Layer 3 & Layanan Jaringan Gateway
- **Standar:** OSPF (RFC 2328)
- **Mengapa digunakan?** Untuk pertukaran rute otomatis di dalam satu *Autonomous System* (AS), OSPF menjadi pilihan paling stabil dan skalabel dibanding rute statis.

## 2. Topologi Lab

![Topologi MikroTik Capstone](/ecosystem/mikrotik/labs/capstone/MIKROTIK_DASAR_TOPOLOGY.png)

::: warning Catatan Topologi
Topologi untuk **MikroTik RouterOS** ini dirancang sedemikian rupa pada simulator agar alamat MAC setiap node dapat terdeteksi langsung di Winbox.
:::

##### R-MAIN:

| Perangkat | Antarmuka | Alamat IP          | Peran                   |
| :-------- | :-------- | :----------------- | :---------------------- |
| R-MAIN    | eth1      | 192.168.197.141/24 | Backbone-Core / Uplink  |
|           | eth2      | 172.16.1.1/30      | Antarmuka Bridge OSPF   |
|           | eth3      | 172.16.2.1/30      | Antarmuka Bridge OSPF   |
|           | eth4      | 172.16.3.1/30      | Antarmuka Bridge OSPF   |
|           | eth5      | 172.16.4.1/30      | Antarmuka Bridge OSPF   |

##### NET-B:

| Perangkat | Antarmuka | Alamat IP     | Peran  |
| :-------- | :-------- | :------------ | :----- |
| NET-B     | eth1      | 172.16.1.2/30 | AREA 0 |

##### NET-C:

| Perangkat | Antarmuka | Alamat IP     | Peran  |
| :-------- | :-------- | :------------ | :----- |
| NET-C     | eth2      | 172.16.4.2/30 | AREA 0 |

##### NET-E:

| Perangkat | Antarmuka | Alamat IP     | Peran  |
| :-------- | :-------- | :------------ | :----- |
| NET-E     | eth1      | 172.16.2.2/30 | AREA 0 |

##### NET-G:

| Perangkat | Antarmuka | Alamat IP     | Peran  |
| :-------- | :-------- | :------------ | :----- |
| NET-G     | eth1      | 172.16.3.2/30 | AREA 0 |

::: info Catatan OSPF
Pada OSPF, mask jaringan sering dipadankan dengan *wildcard mask*. Contoh: prefix `/24` (`255.255.255.0`) setara dengan *wildcard mask* `0.0.0.255`.
:::

## 3. Panduan Konfigurasi

### Langkah 1: Pengaturan Identitas Dasar

Buka Winbox dan ubah nama identitas masing-masing router sesuai tabel topologi:

```text
System > Identity > Name: R-MAIN
# Ulangi untuk NET-B, NET-C, NET-E, dan NET-G sesuai tabel topologi
```

::: details Setara Perintah CLI
`/system identity set name=R-MAIN`
:::

### Langkah 2: Konfigurasi Layanan & OSPF

#### Langkah 2.1: Konfigurasi Firewall NAT & DNS pada R-MAIN via Winbox

```text
IP > FIREWALL > NAT
CHAIN=srcnat
ACTION=masquerade
OUT-INTERFACE=eth1

IP > DNS > SETTINGS
SERVERS=8.8.8.8
ALLOW-REMOTE-REQUESTS=yes
```

#### Langkah 2.2: Konfigurasi Alamat IP Antarmuka

```text
IP > ADDRESSES > ADDRESS
R-MAIN eth2 172.16.1.1/30
R-MAIN eth3 172.16.2.1/30
R-MAIN eth4 172.16.3.1/30
R-MAIN eth5 172.16.4.1/30

NET-B eth1 172.16.1.2/30
# Lanjutkan pola yang sama untuk NET-C, NET-E, dan NET-G
```

#### Langkah 2.3: Konfigurasi OSPF

```bash
# R-MAIN
/routing ospf instance add name=default-v2 version=2 originate-default=if-installed
/routing ospf area add instance=default-v2 name=backbone area-id=0.0.0.0
/routing ospf interface-template add area=backbone interfaces=eth2
# Lanjutkan untuk eth3, eth4, dan eth5 pada R-MAIN

# NET-B
/routing ospf instance add name=default-v2 version=2
/routing ospf area add instance=default-v2 name=backbone area-id=0.0.0.0
/routing ospf interface-template add area=backbone interfaces=eth1
# Terapkan pola yang sama pada NET-C, NET-E, dan NET-G
```

## 4. Verifikasi & Pemecahan Masalah

**Perintah & Pemeriksaan Utama:**

- **Uji Konektivitas Jaringan:**
  - Pastikan status pada `Routing > OSPF > Neighbor` adalah **Full**.
  - Jalankan `ping 8.8.8.8` (Server DNS Google) dari setiap router.
  - Jalankan `ping 172.16.1.2` (`NET-B`) dari `R-MAIN` maupun antar-router lainnya.
- **Pemeriksaan 1:** Apakah status neighbor OSPF sudah **Full**?
- **Pemeriksaan 2:** Apakah seluruh router dapat melakukan ping ke DNS Google (`8.8.8.8`)?
- **Pemeriksaan 3:** Apakah seluruh router dapat saling terhubung satu sama lain?

## 5. Catatan Pribadi (Sentuhan Oktanetflow)

- **Tingkat Kesulitan:** Mudah
- **Kesalahan yang Pernah Terjadi:** Konfigurasinya cukup ringkas, tetapi sempat terkendala saat dijalankan di PNETLab karena konsol HTML tidak bisa langsung dipakai untuk mengaktifkan RoMON.
- **Sumber Terkait:**
  - [Dynamic Routing](/guide/layer-3/dynamic-routing)
