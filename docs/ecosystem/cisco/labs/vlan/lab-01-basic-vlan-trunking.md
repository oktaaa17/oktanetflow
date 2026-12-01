---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan lengkap Lab 01 Dasar VLAN & Trunking menggunakan Cisco Packet Tracer. Pelajari segmentasi broadcast domain, konfigurasi port access, dan trunking IEEE 802.1Q."
  - - meta
    - name: keywords
      content: "Cisco Packet Tracer, Tutorial VLAN, Konfigurasi Trunking, Jaringan Komputer, Cisco Lab Indonesia, Switch Port Access, IEEE 802.1Q, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Dasar VLAN & Trunking - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Tutorial praktis konfigurasi VLAN dan Trunking di Cisco Packet Tracer untuk pemula."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/ecosystem/cisco/labs/vlan/lab-vlan-dasar-trunking-topology.png"
  - - meta
    - name: "twitter:card"
      content: "summary_large_image"
  - - meta
    - name: "twitter:title"
      content: "Belajar Dasar VLAN & Trunking Cisco - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/ecosystem/cisco/labs/vlan/lab-01-basic-vlan-trunking"
---

# Lab 01: Dasar VLAN & Trunking

## 1. Ringkasan Konsep

> **Ringkasan Singkat:** VLAN membagi satu jaringan fisik menjadi beberapa kelompok perangkat secara logis untuk mengisolasi *broadcast domain*.

- **Peran:** Penerusan Data Layer 2 (*Layer 2 Data Forwarding*)
- **Standar:** IEEE 802.1Q
- **Mengapa digunakan?** Segmentasi *Broadcast Domain*, isolasi logis, serta peningkatan keamanan dan performa jaringan.

## 2. Topologi Lab

![Topologi VLAN & Trunking](/ecosystem/cisco/labs/vlan/lab-vlan-dasar-trunking-topology.png)

##### SWITCH-1:

| Perangkat | Antarmuka    | Alamat IP   | Peran       | VLAN ID    |
| :-------- | :----------- | :---------- | :---------- | :--------- |
| Switch-1  | fa0/1, fa3/1 | -           | Switch Inti | [10,20,30] |
| PC-1      | fa1/1        | 192.168.1.1 | Access      | 10         |
| PC-2      | fa2/1        | 192.168.1.3 | Access      | 20         |
| PC-3      | fa3/1        | 192.168.1.5 | Access      | 30         |

##### SWITCH-2:

| Perangkat | Antarmuka    | Alamat IP   | Peran       | VLAN ID    |
| :-------- | :----------- | :---------- | :---------- | :--------- |
| Switch-2  | fa0/1, fa3/1 | -           | Switch Inti | [10,20,30] |
| PC-1      | fa1/1        | 192.168.1.2 | Access      | 10         |
| PC-2      | fa2/1        | 192.168.1.4 | Access      | 20         |
| PC-3      | fa3/1        | 192.168.1.6 | Access      | 30         |

::: info Informasi Pengalamatan
`CIDR:` `/24` secara bawaan

`DEFAULT GATEWAY:` `192.168.1.1`
:::

## 3. Panduan Konfigurasi

### Langkah 1: Konfigurasi Dasar PC

Buka *Command Prompt* pada tiap PC dan atur alamat IP sesuai tabel topologi:

```bash
PC-1>
C:\>ipconfig 192.168.1.1 255.255.255.0 192.168.1.1
PC-2>
C:\>ipconfig 192.168.1.2 255.255.255.0 192.168.1.1
# Lanjutkan pola yang sama sesuai tabel topologi di atas
```

::: details Penjelasan Perintah
`ipconfig`: Mengatur alamat IP, *subnet mask*, dan *default gateway* pada antarmuka jaringan PC.
:::

### Langkah 2: Konfigurasi VLAN & Trunking

#### Langkah 2.1: Pembuatan VLAN

```bash
Switch>
Switch>en
Switch#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
Switch(config)#vlan 10
Switch(config-vlan)#name IT-DEPARTMENT
Switch(config-vlan)#ex
Switch(config)#vlan 20
Switch(config-vlan)#name SALES-DEPARTMENT
Switch(config-vlan)#ex
Switch(config)#vlan 30
Switch(config-vlan)#name FINANCE-DEPARTMENT
Switch(config-vlan)#ex
```

::: tip Tips Konfigurasi
Buat daftar VLAN yang sama di setiap switch yang berpartisipasi.
Gunakan `hostname <nama-switch>` pada tiap switch agar identifikasi perangkat lebih rapi.
:::

#### Langkah 2.2: Penetapan Port Access VLAN

```bash
Switch>
Switch>en
Switch#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
Switch(config)#int fa1/1
Switch(config-if)#switchport access vlan 10
Switch(config-if)#ex
# Terapkan pola yang sama pada port lain sesuai tabel topologi
```

#### Langkah 2.3: Penetapan Port Trunk

```bash
Switch>
Switch>en
Switch#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
Switch(config)#int fa0/1
Switch(config-if)#switchport mode trunk
Switch(config-if)#switchport trunk allowed vlan 10,20,30
# Terapkan konfigurasi trunk yang sama pada Switch-2
```

## 4. Verifikasi & Pemecahan Masalah

**Perintah Utama:**

- **Uji Konektivitas Jaringan:**
  - `ping <alamat-ip>` antar PC dalam **VLAN ID yang sama** harus berhasil saling terhubung.
  - `ping <alamat-ip>` antar PC dengan **VLAN ID berbeda** harus gagal (terisolasi).
- **Pemeriksaan Port VLAN:**

```bash
Switch(config)#do show vlan brief

VLAN Name                             Status    Ports
---- -------------------------------- --------- -------------------------------
1    default                          active    Fa4/1, Fa5/1
10   IT-DEPARTEMENT                   active    Fa1/1
20   SALES-DEPARTEMENT                active    Fa2/1
29   VLAN0029                         active
30   FINANCE-DEPARTEMENT              active    Fa3/1
1002 fddi-default                     active
1003 token-ring-default               active
1004 fddinet-default                  active
1005 trnet-default                    active
```

- **Pemeriksaan 1:** Apakah pengujian ping sesuai dengan aturan isolasi VLAN?
- **Pemeriksaan 2:** Apakah seluruh VLAN tampil dan terikat pada port yang benar?

## 5. Catatan Pribadi (Sentuhan Oktanetflow)

- **Tingkat Kesulitan:** Mudah
- **Kesalahan yang Pernah Terjadi:** Penyiapan VLAN sering membingungkan di awal. Pastikan port *Trunk* sudah dikonfigurasi di kedua ujung switch sebelum menguji komunikasi lintas switch.
- **Sumber Terkait:**
  - [Konsep VLAN](/guide/layer-2/vlans)
- **Unduhan:**
  <ButtonVue variant="secondary" as="a" class="no-underline!" href="/ecosystem/cisco/labs/vlan/lab-vlan-dasar-trunking.pkt" download>
  lab-vlan-dasar-trunking.pkt (Konfigurasi Lengkap)
  </ButtonVue>
