---
outline: deep
---

# Konsep VLAN <Badge type="tip" text="beta" />

## VLAN (*Virtual Local Area Network*)

### 1. Konsep & Analogi

::: info Definisi Singkat
VLAN (*Virtual Local Area Network*) adalah teknologi pada switch yang memungkinkan segmentasi dan isolasi jaringan secara logis di dalam satu perangkat fisik yang sama.
:::

- **Analogi:** Kantor dengan sekat ruang kerja tiap departemen.

  Bayangkan sebuah kantor terbuka tanpa ruang kerja terpisah. Jika satu orang dari departemen A berdiskusi, seluruh departemen lain ikut mendengarnya. Sebaliknya, jika masing-masing departemen berada di ruang kerja terpisah (`VLAN`), lalu lintas komunikasi mereka tetap terisolasi.

- **Karakteristik Utama:**
  - *Broadcast Domain Segmentation* (Membentuk *broadcast domain* terpisah untuk tiap VLAN).
  - *Logical Isolation* (Perangkat dan pengguna dikelompokkan berdasarkan kebutuhan logis, bukan lokasi fisik kabel).
  - Peningkatan Keamanan dan Performa (Mengurangi lalu lintas *broadcast* yang tidak perlu antar departemen).

::: info Catatan
Secara bawaan (*default*), sebuah switch hanya memiliki satu *broadcast domain*. Melalui mekanisme *frame flooding*, paket *broadcast* akan disebarkan ke seluruh port aktif kecuali jika disegmentasi menggunakan VLAN.
:::

### 2. Anatomi Header IEEE 802.1Q VLAN Tagging

*Fokus pada bagian penting:*

1. **Tag Protocol Identifier / TPID (2 byte):** Mengidentifikasi bahwa frame Ethernet membawa penanda (*tag*) IEEE 802.1Q.
2. **Tag Control Information / TCI (2 byte):** Menyimpan informasi kontrol yang terdiri atas *Priority*, *DEI (Drop Eligible Indicator)*, dan *VID (VLAN ID)*.

### 3. Mekanisme Kerja

Bagaimana VLAN memfilter distribusi *broadcast* di dalam switch?

```mermaid
graph LR
    classDef switch fill:#2d3436,color:#fff,stroke:#000,stroke-width:2px;
    classDef vlanActive fill:#2ecc71,color:#fff,stroke:#27ae60,stroke-width:2px;
    classDef vlanInactive fill:#2d3436,color:#636e72,stroke:#000,stroke-width:1px,stroke-dasharray: 5 5;
    classDef source fill:#e67e22,color:#fff,stroke:#d35400,stroke-width:3px;

    SRC((Broadcast Masuk <br/> VLAN 20)) --- SW

    subgraph Cisco_Switch [Switch Layer 2]
        direction LR
        SW((Switch <br/> Inti))

        subgraph G1 [Segmen VLAN 20]
            direction TB
            P_ACT[Port 1-6 <br/> STATUS: AKTIF]
        end

        subgraph G2 [Segmen VLAN 10]
            direction TB
            P_BLK[Port 7-12 <br/> STATUS: TERISOLASI]
        end
    end

    SW ===|Diteruskan| P_ACT
    SW -.-|Disaring| P_BLK

    class SW switch
    class SRC source
    class P_ACT vlanActive
    class P_BLK vlanInactive

    linkStyle 0 stroke:#e67e22,stroke-width:4px
    linkStyle 1 stroke:#2ecc71,stroke-width:4px
    linkStyle 2 stroke:#000,stroke-width:1px,opacity:0.3
```

### 4. Praktikum Jaringan: Implementasi

#### Implementasi Multivendor

- **Cisco**: [Lab 01: Dasar VLAN & Trunking](/ecosystem/cisco/labs/vlan/lab-01-basic-vlan-trunking)
- **MikroTik**: [Lab 01: Dasar VLAN & Trunking](/ecosystem/mikrotik/labs/vlan/lab-01-basic-vlan-trunking)
- **Juniper**: [Lab 01: Dasar VLAN & Trunking](/ecosystem/juniper/labs/vlan/lab-01-basic-vlan-trunking)
- **Ruijie**: [Lab 01: Dasar VLAN & Trunking](/ecosystem/ruijie/labs/vlan/lab-01-basic-vlan-trunking)

::: tip Dukungan Lab Lanjutan Segera Hadir
Skenario VLAN lanjutan (seperti VTP, QinQ, dan Private VLAN) akan ditambahkan secara bertahap. Pantau terus pembaruan materi kami.
:::

<QuickQuiz topic="vlans" />
