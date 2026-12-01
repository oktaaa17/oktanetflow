---
outline: deep
head:
  - - meta
    - name: description
      content: "Belajar dynamic routing Cisco menengah: konfigurasi OSPF Multi-Area, area backbone 0, passive-interface, dan verifikasi konektivitas antar area."
  - - meta
    - name: keywords
      content: "Cisco Packet Tracer, Dynamic Routing, OSPF Multi-Area, Lab Jaringan, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 03: Dynamic Routing Menengah (OSPF Multi-Area) - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Panduan praktis konfigurasi OSPF Multi-Area pada jaringan Cisco dengan pembagian Area 0, Area 1, Area 2, dan Area 3."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/ecosystem/cisco/labs/routers/lab-03-dynamic-routing-intermediate"
---

# Lab 03: Dynamic Routing Menengah (OSPF Multi-Area)

## 1. Ringkasan Konsep

> **Ringkasan Singkat:** *Dynamic Routing* memungkinkan router mempelajari, mengevaluasi, dan menyesuaikan jalur secara otomatis antar jaringan menggunakan protokol seperti OSPF agar penerusan paket tetap efisien tanpa pengelolaan rute statis manual.

- **Peran:** Penentuan Jalur & Penerusan Paket Layer 3 (*Network Layer*)
- **Standar:** Cisco IOS / Standar RFC (OSPF: RFC 2328, BGP: RFC 4271)
- **Mengapa digunakan?**
  - Menghitung jalur optimal secara otomatis dan beradaptasi terhadap perubahan topologi (*failover*).
  - Menghilangkan kebutuhan manajemen rute statis manual pada jaringan kompleks yang terus berkembang.
  - Berbeda dengan switch Layer 2 yang meneruskan frame di dalam LAN berbasis alamat MAC, router meneruskan paket IP antar jaringan berbeda menggunakan tabel routing.

## 2. Topologi Lab

![Topologi Lab OSPF Multi-Area](https://github.com/testing-abc17777/CISCO_UPT_BLK/blob/master/pertemuan-ke-22-senin-17-november-2025/src/assets/Screenshot%202025-12-17%20142839.png?raw=true)

##### AREA-1:

| Perangkat | Antarmuka    | Alamat IP                    | Peran         |
| :-------- | :----------- | :--------------------------- | :------------ |
| R-0       | se2/0, fa4/0 | 10.0.0.9/30, 10.0.0.1/30     | Router Inti   |
| R-3       | SE2/0, FA0/0 | 10.0.0.10/30, 192.168.1.0/24 | Router Cabang |
| PC-1      | fa0/0        | 192.168.1.2                  | Klien         |

##### AREA-2:

| Perangkat | Antarmuka           | Alamat IP                              | Peran         |
| :-------- | :------------------ | :------------------------------------- | :------------ |
| R-1       | se2/0, fa4/0, fa5/0 | 10.0.0.13/30, 10.0.0.2/30, 10.0.0.5/30 | Router Inti   |
| R-4       | SE2/0, FA0/0        | 10.0.0.14/30, 192.168.2.0/24           | Router Cabang |
| PC-2      | fa0/0               | 192.168.2.2                            | Klien         |

##### AREA-3:

| Perangkat | Antarmuka    | Alamat IP                    | Peran         |
| :-------- | :----------- | :--------------------------- | :------------ |
| R-2       | se2/0, fa4/0 | 10.0.0.6/30, 10.0.0.17/30    | Router Inti   |
| R-5       | SE2/0, FA0/0 | 10.0.0.18/30, 192.168.3.0/24 | Router Cabang |
| PC-3      | fa0/0        | 192.168.3.2                  | Klien         |

## 3. Panduan Konfigurasi

### Langkah 1: Konfigurasi Dasar PC

Buka *Command Prompt* pada tiap PC dan atur alamat IP masing-masing:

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

### Langkah 2: Konfigurasi Router & OSPF Multi-Area

#### Langkah 2.1: Konfigurasi Port Router

- ##### AREA-1

```bash
R-3>
R-3>en
R-3#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-3(config)#interface Serial2/0
R-3(config-if)#ip address 10.0.0.1 255.255.255.252
R-3(config-if)#exit
R-3(config)#interface Fa0/0
R-3(config-if)#ip address 192.168.1.1 255.255.255.0
# Terapkan pola yang sama sesuai tabel topologi
```

- ##### AREA-2

```bash
R-4>
R-4>en
R-4#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-4(config)#interface Serial2/0
R-4(config-if)#ip address 10.0.0.14 255.255.255.252
R-4(config-if)#exit
R-4(config)#interface Fa0/0
R-4(config-if)#ip address 192.168.2.1 255.255.255.0
# Terapkan pola yang sama sesuai tabel topologi
```

- ##### AREA-3

```bash
R-5>
R-5>en
R-5#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
R-5(config)#interface Serial2/0
R-5(config-if)#ip address 10.0.0.18 255.255.255.252
R-5(config-if)#exit
R-5(config)#interface Fa0/0
R-5(config-if)#ip address 192.168.3.1 255.255.255.0
# Terapkan pola yang sama sesuai tabel topologi
```

::: tip Tips Konfigurasi
Jalankan `no shutdown` pada setiap port setelah menetapkan alamat IP agar antarmuka langsung aktif.
:::

#### Langkah 2.2: Konfigurasi Dynamic Routing (OSPF Multi-Area)

- ##### AREA-1

```bash
R-3>
R-3>en
R-3#conf t
R-3(config)#router ospf 1
R-3(config-router)#network 10.0.0.8 0.0.0.3 area 1
R-3(config-router)#network 192.168.1.0 0.0.0.255 area 1
R-3(config-router)#passive-interface Fa0/1
R-3(config-router)#exit

R-0>
R-0>en
R-0#conf t
R-0(config)#router ospf 1
R-0(config-router)#network 10.0.0.0 0.0.0.3 area 0
R-0(config-router)#network 10.0.0.8 0.0.0.3 area 1
```

- ##### AREA-2

```bash
R-4>
R-4>en
R-4#conf t
R-4(config)#router ospf 1
R-4(config-router)#network 10.0.0.12 0.0.0.3 area 2
R-4(config-router)#network 192.168.2.0 0.0.0.255 area 2
R-4(config-router)#passive-interface Fa0/1
R-4(config-router)#exit

R-1>
R-1>en
R-1#conf t
R-1(config)#router ospf 1
R-1(config-router)#network 10.0.0.0 0.0.0.3 area 0
R-1(config-router)#network 10.0.0.4 0.0.0.3 area 0
R-1(config-router)#network 10.0.0.12 0.0.0.3 area 2
```

- ##### AREA-3

```bash
R-5>
R-5>en
R-5#conf t
R-5(config)#router ospf 1
R-5(config-router)#network 10.0.0.16 0.0.0.3 area 3
R-5(config-router)#network 192.168.3.0 0.0.0.255 area 3
R-5(config-router)#passive-interface Fa0/1
R-5(config-router)#exit

R-2>
R-2>en
R-2#conf t
R-2(config)#router ospf 1
R-2(config-router)#network 10.0.0.4 0.0.0.3 area 0
R-2(config-router)#network 10.0.0.16 0.0.0.3 area 3
```

::: tip Catatan OSPF Multi-Area
Gunakan `network <alamat-jaringan> <wildcard-mask> area <nomor-area>` untuk mendaftarkan segmen ke area masing-masing (dengan `area 0` sebagai area *backbone* utama), dan aktifkan `passive-interface <antarmuka>` pada port yang menghadap klien agar tidak mengirim paket Hello OSPF yang tidak perlu.
:::

## 4. Verifikasi & Pemecahan Masalah

**Perintah Utama:**

- **Uji Konektivitas Jaringan:** `PC1: ping 192.168.3.2`, `PC3: ping 192.168.1.2`
- **Pemeriksaan 1:** Apakah ping ke subnet tujuan di area lain berhasil?
- **Pemeriksaan 2:** Apakah ping ke *default gateway* masing-masing area berjalan normal?

## 5. Catatan Pribadi (Sentuhan Oktanetflow)

- **Tingkat Kesulitan:** Menengah
- **Kesalahan yang Pernah Terjadi:** Konfigurasi *Dynamic Routing* multi-area lebih kompleks daripada *Static Routing*, tetapi sangat memudahkan ketika node atau subnet baru ditambahkan tanpa konfigurasi ulang di seluruh router.
- **Sumber Terkait:**
  - [Dynamic Routing](/guide/layer-3/dynamic-routing)
  - [Lab 02: Dasar Dynamic Routing](/ecosystem/cisco/labs/routers/lab-02-dynamic-routing-basic)
- **Unduhan:**
  <ButtonVue variant="secondary" as="a" class="no-underline!" href="/ecosystem/cisco/labs/routers/assets/lab-dynamic-routing-intermediate/lab-dynamic-routing-intermediate-ospf-multiarea.pkt" download>
  lab-dynamic-routing-intermediate-ospf-multiarea.pkt (Konfigurasi Lengkap)
  </ButtonVue>
