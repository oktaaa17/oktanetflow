---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan lengkap Lab 02 Dasar VLAN Router-on-a-Stick (ROAS) menggunakan Cisco Packet Tracer untuk komunikasi antar VLAN melalui sub-interface router."
  - - meta
    - name: keywords
      content: "Cisco Packet Tracer, VLAN ROAS, Router on a Stick, Sub-Interface, IEEE 802.1Q, Inter-VLAN Routing, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 02: Dasar VLAN ROAS - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Tutorial praktis konfigurasi Router-on-a-Stick (ROAS) untuk inter-VLAN routing di Cisco Packet Tracer."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/ecosystem/cisco/labs/vlan/lab-vlan-roas-assets/ROAS_TOPOLOGY.png"
  - - meta
    - name: "twitter:card"
      content: "summary_large_image"
  - - meta
    - name: "twitter:title"
      content: "Lab 02: Dasar VLAN ROAS - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/ecosystem/cisco/labs/vlan/lab-02-vlan-roas"
---

# Lab 02: Dasar VLAN ROAS (*Router-on-a-Stick*)

## 1. Ringkasan Konsep

> **Ringkasan Singkat:** *Router-on-a-Stick* (ROAS) memungkinkan sebuah router menghubungkan beberapa VLAN yang berbeda melalui satu tautan fisik *trunk* menggunakan *sub-interface* terpisah untuk setiap VLAN.

- **Peran:** *Inter-VLAN Routing* (Layer 2 & Layer 3)
- **Standar:** IEEE 802.1Q
- **Mengapa digunakan?** Segmentasi *Broadcast Domain*, isolasi logis, keamanan lebih baik, sekaligus tetap menghemat jumlah port fisik router.

## 2. Topologi Lab

![Topologi VLAN ROAS](/ecosystem/cisco/labs/vlan/lab-vlan-roas-assets/ROAS_TOPOLOGY.png)

##### SWITCH-1:

| Perangkat | Antarmuka | Alamat IP  | Peran              | VLAN ID    |
| :-------- | :-------- | :--------- | :----------------- | :--------- |
| Switch-1  | fa0/1     | -          | Switch Inti (Trunk)| [10,20,30] |
| PC-1      | fa1/1     | 10.0.0.2   | Access             | 10         |
| PC-2      | fa2/1     | 10.0.0.3   | Access             | 10         |
| PC-3      | fa3/1     | 10.0.0.66  | Access             | 20         |
| PC-4      | eth6/1    | 10.0.0.67  | Access             | 20         |
| PC-5      | eth8/1    | 10.0.0.131 | Access             | 30         |
| PC-6      | eth7/1    | 10.0.0.130 | Access             | 30         |

::: info Informasi Pengalamatan
`CIDR:` `/26`

`DEFAULT GATEWAY VLAN 10 Engineering:` `10.0.0.1`

`DEFAULT GATEWAY VLAN 20 HR:` `10.0.0.65`

`DEFAULT GATEWAY VLAN 30 Sales:` `10.0.0.129`

`SUBNET MASK`: `255.255.255.192` (`256 - 64 = 192`)
:::

## 3. Panduan Konfigurasi

### Langkah 1: Konfigurasi Dasar PC

Buka *Command Prompt* pada tiap PC dan atur alamat IP serta *default gateway* sesuai VLAN masing-masing:

```bash
PC-1>
C:\>ipconfig 10.0.0.2 255.255.255.192 10.0.0.1
PC-2>
C:\>ipconfig 10.0.0.3 255.255.255.192 10.0.0.1
# Lanjutkan pola yang sama sesuai tabel topologi di atas
```

::: details Penjelasan Perintah
`ipconfig`: Mengatur alamat IP, *subnet mask*, dan *default gateway* pada antarmuka jaringan PC.
:::

### Langkah 2: Konfigurasi VLAN, Trunk & Sub-Interface

#### Langkah 2.1: Pembuatan VLAN pada Switch

```bash
Switch>
Switch>en
Switch#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
Switch(config)#vlan 10
Switch(config-vlan)#name Engineering
Switch(config-vlan)#ex
Switch(config)#vlan 20
Switch(config-vlan)#name HR
Switch(config-vlan)#ex
Switch(config)#vlan 30
Switch(config-vlan)#name Sales
Switch(config-vlan)#ex
```

::: tip Tips Konfigurasi
Definisikan VLAN untuk setiap departemen dan gunakan `hostname <nama-perangkat>` agar struktur perangkat mudah dikenali.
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
# Terapkan pada port lain sesuai tabel topologi
```

#### Langkah 2.3: Penetapan Port Trunk ke Router

```bash
Switch>
Switch>en
Switch#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
Switch(config)#int fa0/1
Switch(config-if)#switchport mode trunk
Switch(config-if)#switchport trunk allowed vlan 10,20,30
```

#### Langkah 2.4: Konfigurasi Sub-Interface pada Router

```bash
Router>
Router>en
Router#conf t
Enter configuration commands, one per line.  End with CNTL/Z.
Router(config)#int fa0/0
Router(config-if)#no shutdown
Router(config-if)#exit
Router(config)#int fa0/0.10
Router(config-subif)#encapsulation dot1Q 10
Router(config-subif)#ip address 10.0.0.1 255.255.255.192
Router(config-subif)#exit
# Terapkan pola yang sama untuk sub-interface VLAN 20 (.20) dan VLAN 30 (.30)
```

## 4. Verifikasi & Pemecahan Masalah

**Perintah Utama:**

- **Uji Konektivitas Jaringan:**
  - `ping <alamat-ip>` antar PC pada VLAN yang sama maupun antar VLAN (via router) kini harus berhasil terhubung.
- **Pemeriksaan Port VLAN:**

```bash
Switch(config)#do show vlan brief

VLAN Name                             Status    Ports
---- -------------------------------- --------- -------------------------------
1    default                          active    Fa4/1, Fa5/1, Eth9/1
10   Engineering                      active    Fa1/1, Fa2/1
20   HR                               active    Fa3/1, Eth6/1
30   Sales                            active    Eth7/1, Eth8/1
1002 fddi-default                     active
1003 token-ring-default               active
1004 fddinet-default                  active
1005 trnet-default                    active
```

- **Pemeriksaan Sub-Interface Router:**

```bash
Router(config)#do sh ip int brief

-------------------------------------------------------------------------------
Interface              IP-Address      OK? Method Status                Protocol
FastEthernet0/0        unassigned      YES manual up                    up
FastEthernet0/0.10     10.0.0.1        YES manual up                    up
FastEthernet0/0.20     10.0.0.65       YES manual up                    up
FastEthernet0/0.30     10.0.0.129      YES manual up                    up
FastEthernet1/0        unassigned      YES unset  administratively down down
Serial2/0              unassigned      YES unset  administratively down down
Serial3/0              unassigned      YES unset  administratively down down
FastEthernet4/0        unassigned      YES unset  administratively down down
FastEthernet5/0        unassigned      YES unset  administratively down down
```

- **Pemeriksaan 1:** Apakah pengujian ping antar VLAN berhasil melewati gateway router?
- **Pemeriksaan 2:** Apakah seluruh VLAN terdaftar pada port yang benar?
- **Pemeriksaan 3:** Apakah seluruh *sub-interface* router berstatus `up/up`?

## 5. Catatan Pribadi (Sentuhan Oktanetflow)

- **Tingkat Kesulitan:** Mudah
- **Kesalahan yang Pernah Terjadi:** Konfigurasi ROAS terlihat sederhana, tetapi kesalahan kecil sering muncul jika alamat *default gateway* di sisi PC tidak sesuai dengan *sub-interface* VLAN ID-nya.
- **Sumber Terkait:**
  - [Konsep VLAN](/guide/layer-2/vlans)
- **Unduhan:**
  <ButtonVue variant="secondary" as="a" class="no-underline!" href="/ecosystem/cisco/labs/vlan/lab-vlan-roas-assets/lab-vlan-dasar-roas.pkt" download>
  lab-vlan-dasar-roas.pkt (Konfigurasi Lengkap)
  </ButtonVue>
