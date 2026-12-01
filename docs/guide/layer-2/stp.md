---
outline: deep
---

# Konsep Spanning Tree Protocol (STP) <Badge type="tip" text="beta" />

## Spanning Tree Protocol (STP)

### 1. Konsep & Analogi

::: info Definisi Singkat
STP (*Spanning Tree Protocol*) adalah protokol Layer 2 pada switch yang mencegah terjadinya *loop* jaringan dengan memblokir jalur redundan berlebih secara otomatis berdasarkan prioritas perangkat.
:::

- **Analogi:** Petugas pengatur portal di jalan tol bercabang ganda.

  Bayangkan dua jalan tol menuju kota yang sama. Tanpa aturan penutup jalur sementara, kendaraan (paket data) bisa berputar tanpa henti hingga terjadi kemacetan total (*broadcast storm*). STP bertindak sebagai pengatur yang menutup sementara salah satu jalur cadangan; apabila jalur utama terputus, jalur cadangan segera dibuka kembali secara otomatis.

- **Karakteristik Utama:**
  - *Loop Prevention* (Mencegah *switching loop* dan *broadcast storm* antar switch).
  - *Root Bridge Election* (Pemilihan switch pusat referensi berdasarkan nilai *Bridge Identifier* / BID terkecil).

::: info Rumus Bridge Identifier
`BID (Bridge Identifier) = (Prioritas + Nomor VLAN) : (Alamat MAC Sistem)`
:::

### 2. Anatomi Header BPDU (*Bridge Protocol Data Unit*)

*Fokus pada bagian penting:*

1. **Root Bridge ID:** Nilai BID milik switch yang terpilih sebagai *Root Bridge* saat ini.
2. **Root Path Cost:** Total akumulasi biaya (*cost*) jalur dari switch pengirim menuju *Root Bridge*.
3. **Sender Bridge ID:** Nilai BID dari switch yang mengirimkan frame BPDU tersebut.
4. **Sender Port ID:** Identifikasi port pengirim BPDU pada switch sumber.
5. **Timers:** Parameter pewaktu proses STP (*Hello Time*, *Max Age*, dan *Forward Delay*).

### 3. Mekanisme Kerja

Bagaimana STP menentukan peran port di antara beberapa switch yang saling terhubung?

```mermaid
graph TD
    Root[Switch A<br><b>ROOT BRIDGE</b><br>Jaringan Utama]
    SW2[Switch B<br><b>NON-ROOT</b>]
    SW3[Switch C<br><b>NON-ROOT</b>]

    Root -- "DP  -------------------------  RP" --- SW2
    Root -- "DP  -------------------------  RP" --- SW3
    SW2 -- "DP  -------------------------  NDP (Diblokir)" --- SW3

    style Root fill:#28a745,color:#fff,stroke:#1e7e34,stroke-width:2px
    style SW2 fill:#17a2b8,color:#fff,stroke:#117a8b,stroke-width:2px
    style SW3 fill:#6c757d,color:#fff,stroke:#545b62,stroke-width:2px
```

### 4. Praktikum Jaringan: Implementasi

#### Cisco Mastery

- **Cisco**: Lab STP *(segera hadir)*.

::: tip Dukungan Multivendor Segera Hadir
Materi praktikum STP untuk Cisco dan vendor lainnya sedang dalam penyusunan. Pantau terus pembaruan berkala di Oktanetflow.
:::

<QuickQuiz topic="stp" />
