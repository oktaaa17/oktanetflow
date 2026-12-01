---
outline: deep
head:
  - - meta
    - name: description
      content: "Lab 04 Cisco: Integrasi Dynamic Routing (OSPF Multi-Area) dengan Static Routing menggunakan default-information originate di Cisco Packet Tracer."
  - - meta
    - name: keywords
      content: "Cisco Packet Tracer, Dynamic Static Routing, OSPF, Static Route, default-information originate, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 04: Dasar Dynamic-Static Routing Cisco - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Integrasi routing dinamis OSPF dengan segmen static routing serta penyebaran default route."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/ecosystem/cisco/labs/routers/assets/lab-dynamic-static/DYNAMIC_STATIC_IMAGE.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/ecosystem/cisco/labs/routers/lab-04-dynamic-static-routing-basic"
---

# Lab 04: Dasar Dynamic-Static Routing

## 1. Ringkasan Konsep

> **Ringkasan Singkat:** Menggabungkan *Dynamic Routing* (OSPF) dan *Static Routing* dalam satu topologi memungkinkan domain dinamis berkomunikasi dengan domain statis secara efisien melalui *default route* (`default-information originate`).

- **Peran:** Penerusan Paket & Integrasi Domain Routing Layer 3
- **Standar:** Cisco IOS / RFC 2328 (OSPF) & RFC 4271 (BGP)
- **Mengapa digunakan?**
  - Protokol dinamis menghitung jalur optimal otomatis di jaringan utama (*core*).
  - Rute statis menjaga kesederhanaan di segmen cabang terisolasi tanpa membebani CPU router kecil.
  - Menggunakan `default-information originate` lebih ringkas daripada redistribusi penuh apabila seluruh trafik keluar menuju satu gerbang inti.

## 2. Topologi Lab

![Topologi Dynamic-Static Routing](/ecosystem/cisco/labs/routers/assets/lab-dynamic-static/DYNAMIC_STATIC_IMAGE.png)

##### Domain Routing OSPF

- ###### Router-Core:

| Perangkat | Antarmuka           | Alamat IP                                   | Peran       |
| :-------- | :------------------ | :------------------------------------------ | :---------- |
| R-MAIN    | se2/0, se3/0, se6/0 | 172.20.3.1/30, 172.20.3.5/30, 172.20.3.9/30 | Router Inti |

- ###### AREA 1:

| Perangkat | Antarmuka    | Alamat IP                     | Peran         |
| :-------- | :----------- | :---------------------------- | :------------ |
| R-1       | se2/0, fa0/0 | 172.20.3.6/30, 192.168.1.1/24 | Router Cabang |
| PC-1      | fa0/0        | 192.168.1.2                   | Klien         |

- ###### AREA 2:

| Perangkat | Antarmuka    | Alamat IP                      | Peran         |
| :-------- | :----------- | :----------------------------- | :------------ |
| R-2       | se2/0, fa0/0 | 172.20.3.10/30, 192.168.2.1/24 | Router Cabang |
| PC-2      | fa0/0        | 192.168.2.2                    | Klien         |

##### Domain Static Routing

- ###### Router-Core:

| Perangkat | Antarmuka           | Alamat IP                                     | Peran       |
| :-------- | :------------------ | :-------------------------------------------- | :---------- |
| R-MAIN    | se2/0, se3/0, se6/0 | 172.20.3.2/30, 172.20.3.13/30, 172.20.3.17/30 | Router Inti |

- ###### R-1-Static:

| Perangkat | Antarmuka    | Alamat IP                      | Peran         |
| :-------- | :----------- | :----------------------------- | :------------ |
| R-1       | se2/0, fa0/0 | 172.20.3.14/30, 192.168.3.1/24 | Router Cabang |
| PC-1      | fa0/0        | 192.168.3.2                    | Klien         |

- ###### R-2-Static:

| Perangkat | Antarmuka    | Alamat IP                      | Peran         |
| :-------- | :----------- | :----------------------------- | :------------ |
| R-2       | se2/0, fa0/0 | 172.20.3.18/30, 192.168.4.1/24 | Router Cabang |
| PC-2      | fa0/0        | 192.168.4.2                    | Klien         |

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

### Langkah 2: Konfigurasi Port, OSPF & Static Routing

#### Langkah 2.1: Konfigurasi Port Router

- ###### Sisi OSPF — Router Core:

```bash
R-main>
R-main>en
R-main#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-main(config)#interface Serial2/0
R-main(config-if)#ip address 172.20.3.1 255.255.255.252
R-main(config-if)#exit
R-main(config)#interface Serial3/0
R-main(config-if)#ip address 172.20.3.5 255.255.255.252
# Lanjutkan sesuai tabel topologi
```

- ##### AREA-1:

```bash
R-1>
R-1>en
R-1#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-1(config)#interface Serial2/0
R-1(config-if)#ip address 172.20.3.6 255.255.255.252
R-1(config-if)#exit
R-1(config)#interface Fa0/0
R-1(config-if)#ip address 192.168.1.1 255.255.255.0
```

- ##### AREA-2:

```bash
R-2>
R-2>en
R-2#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-2(config)#interface Serial2/0
R-2(config-if)#ip address 172.20.3.10 255.255.255.252
R-2(config-if)#exit
R-2(config)#interface Fa0/0
R-2(config-if)#ip address 192.168.2.1 255.255.255.0
```

- ###### Sisi Static Routing — Router Core:

```bash
R-main>
R-main>en
R-main#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-main(config)#interface Serial2/0
R-main(config-if)#ip address 172.20.3.2 255.255.255.252
R-main(config-if)#exit
R-main(config)#interface Serial3/0
R-main(config-if)#ip address 172.20.3.13 255.255.255.252
```

- ##### R-1-Static:

```bash
R-1>
R-1>en
R-1#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-1(config)#interface Serial2/0
R-1(config-if)#ip address 172.20.3.14 255.255.255.252
R-1(config-if)#exit
R-1(config)#interface Fa0/0
R-1(config-if)#ip address 192.168.3.1 255.255.255.0
```

- ##### R-2-Static:

```bash
R-2>
R-2>en
R-2#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-2(config)#interface Serial2/0
R-2(config-if)#ip address 172.20.3.18 255.255.255.252
R-2(config-if)#exit
R-2(config)#interface Fa0/0
R-2(config-if)#ip address 192.168.4.1 255.255.255.0
```

::: tip Tips Konfigurasi
Jangan lupa menjalankan `no shutdown` pada setiap port yang telah diberi alamat IP agar antarmuka langsung aktif.
:::

#### Langkah 2.2: Konfigurasi Dynamic Routing (OSPF Multi-Area)

- ##### Router-core OSPF

```bash
R-main>
R-main>en
R-main#conf t
R-main(config)#router ospf 1
R-main(config)#ip route 0.0.0.0 0.0.0.0 172.20.3.2
R-main(config-router)#network 172.20.3.4 0.0.0.3 area 1
R-main(config-router)#network 172.20.3.8 0.0.0.3 area 2
R-main(config-router)#default-information originate
R-main(config-router)#exit
```

- ##### AREA-1

```bash
R-1>
R-1>en
R-1#conf t
R-1(config)#router ospf 1
R-1(config-router)#network 172.20.3.4 0.0.0.3 area 1
R-1(config-router)#network 192.168.1.0 0.0.0.255 area 1
R-1(config-router)#passive-interface Fa0/0
R-1(config-router)#exit
```

- ##### AREA-2

```bash
R-2>
R-2>en
R-2#conf t
R-2(config)#router ospf 1
R-2(config-router)#network 172.20.3.8 0.0.0.3 area 2
R-2(config-router)#network 192.168.2.0 0.0.0.255 area 2
R-2(config-router)#passive-interface Fa0/0
R-2(config-router)#exit
```

#### Langkah 2.3: Konfigurasi Static Routing

- ##### Router-core Static

```bash
R-main>
R-main>en
R-main#conf t
R-main(config)#ip route 0.0.0.0 0.0.0.0 172.20.3.1
R-main(config)#ip route 192.168.3.0 255.255.255.0 172.20.3.14
R-main(config)#ip route 192.168.4.0 255.255.255.0 172.20.3.18
R-main(config)#exit
```

- ##### R-1-Static

```bash
R-1>
R-1>en
R-1#conf t
R-1(config)#ip route 0.0.0.0 0.0.0.0 172.20.3.13
R-1(config)#exit
```

- ##### R-2-Static

```bash
R-2>
R-2>en
R-2#conf t
R-2(config)#ip route 0.0.0.0 0.0.0.0 172.20.3.17
R-2(config)#exit
```

::: tip Catatan Integrasi OSPF & Static
Perintah `default-information originate` menyebarkan *default route* (`0.0.0.0/0`) ke seluruh router tetangga OSPF sehingga paket tujuan domain statis langsung diteruskan melalui `R-main` tanpa harus mengonfigurasi redistribusi dua arah penuh.
:::

## 4. Verifikasi & Pemecahan Masalah

**Perintah Utama:**

- **Uji Konektivitas Jaringan:** `PC1: ping 192.168.4.2`, `PC4: ping 192.168.1.2`
- **Pemeriksaan 1:** Apakah pengujian ping lintas domain (OSPF <-> Static) berhasil?
- **Pemeriksaan 2:** Apakah ping ke *default gateway* tiap segmen berjalan lancar?

## 5. Catatan Pribadi (Sentuhan Oktanetflow)

- **Tingkat Kesulitan:** Menengah
- **Kesalahan yang Pernah Terjadi:** Awalnya saya mencoba melakukan redistribusi penuh antar domain, padahal mengonfigurasi tautan antar router inti dengan `default-information originate` jauh lebih rapi serta mengurangi beban rute.
- **Sumber Terkait:**
  - [Dynamic Routing](/guide/layer-3/dynamic-routing)
  - [Lab 02: Dasar Dynamic Routing](/ecosystem/cisco/labs/routers/lab-02-dynamic-routing-basic)
  - [Static Routing](/guide/layer-3/static-routing)
  - [Lab 01: Dasar Static Routing](/ecosystem/cisco/labs/routers/lab-01-static-routing)
- **Unduhan:**
  <ButtonVue variant="secondary" as="a" class="no-underline!" href="/ecosystem/cisco/labs/routers/assets/lab-dynamic-static/lab-dynamic-static-basic-complete.pkt" download>
  lab-dynamic-static-basic-complete.pkt (Konfigurasi Lengkap)
  </ButtonVue>
