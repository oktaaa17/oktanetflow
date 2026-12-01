---
outline: deep
---

# Konsep Switch <Badge type="tip" text="beta" />

## Switch

### 1. Konsep & Analogi

::: info Definisi Singkat
Switch adalah perangkat jaringan Layer 2 yang menghubungkan beberapa perangkat dalam satu segmen LAN dan meneruskan frame secara cerdas berdasarkan alamat MAC.
:::

- **Analogi:** Ibarat seorang kurir khusus yang mengantar paket langsung ke alamat penerima yang spesifik tanpa mengetuk setiap rumah.
- **Karakteristik Utama:**
  - *MAC Address Learning & Forwarding* (Mencatat alamat MAC pada tabel MAC dan meneruskan frame ke port tujuan).
  - *Collision Domain* Terpisah (Setiap port switch membentuk jalur *collision domain* independen).
  - Skalabel, efisien, dan berkecepatan tinggi (*hardware switching*).

### 2. Anatomi Header Frame Ethernet

*Fokus pada bagian penting:*

1. **Destination Address (6 byte):** Alamat MAC perangkat tujuan.
2. **Source Address (6 byte):** Alamat MAC perangkat sumber.
3. **Preamble (7 byte):** Pola sinkronisasi sinyal yang menandakan kedatangan frame kepada penerima.

### 3. Mekanisme Kerja

Bagaimana topologi switch memisahkan *collision domain* antar perangkat?

```mermaid
graph TD
    %% Gaya Global
    classDef switch fill:#2d3436,color:#fff,stroke:#000,stroke-width:2px;
    classDef pc fill:#636e72,color:#fff,stroke:#2d3436,stroke-width:1px;
    classDef domain fill:#bd3f32,color:#fff,stroke:#fff,stroke-dasharray: 5 5;

    subgraph Switch_Unit [Network Switch - Layer 2]
        SW((Switch Inti))
    end

    %% Collision Domain 1
    subgraph CD1 [Collision Domain 1]
        PC1[PC-A <br/> MAC: 00:AA:11]
    end

    %% Collision Domain 2
    subgraph CD2 [Collision Domain 2]
        PC2[PC-B <br/> MAC: 00:BB:22]
    end

    %% Collision Domain 3
    subgraph CD3 [Collision Domain 3]
        PC3[PC-C <br/> MAC: 00:CC:33]
    end

    %% Koneksi
    PC1 ---|Port 1| SW
    PC2 ---|Port 2| SW
    PC3 ---|Port 3| SW

    class SW switch;
    class PC1,PC2,PC3 pc;
    class CD1,CD2,CD3 domain;
```

### 4. Praktikum Jaringan: Implementasi

#### Cisco Mastery

- **Cisco**: [Lab 01: Dasar Switch](/ecosystem/cisco/labs/switch/lab-01-basic-switch).

::: tip Dukungan Multivendor Segera Hadir
Materi praktikum switch untuk vendor tambahan sedang disiapkan. Saat ini fokus utama berada pada jalur Cisco Mastery.
:::

<QuickQuiz topic="switch-concept" />
