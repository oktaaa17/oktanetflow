---
outline: deep
---

# Konsep Routing <Badge type="tip" text="beta" />

## Router

### 1. Konsep & Analogi

::: info Definisi Singkat
Router adalah perangkat jaringan Layer 3 yang meneruskan paket data antar segmen jaringan yang berbeda berdasarkan tabel routing.
:::

- **Analogi:** Ibarat petugas pengatur lalu lintas di persimpangan besar yang mengarahkan kendaraan menuju jalur kota yang tepat berdasarkan papan petunjuk arah.
- **Karakteristik Utama:**
  - *Routing* (Penentuan jalur terbaik antar jaringan menggunakan tabel routing).
  - *NAT / Network Address Translation* (Translasi alamat IP privat ke publik dan sebaliknya).
  - *Bandwidth Management* (Pengaturan prioritas dan batasan kapasitas lalu lintas).

### 2. Anatomi Header IPv4

*Fokus pada bagian penting:*

1. **Source Address (32 bit):** Alamat IPv4 perangkat pengirim paket.
2. **Destination Address (32 bit):** Alamat IPv4 tujuan akhir paket yang diperiksa router saat mencari kecocokan rute.

### 3. Mekanisme Kerja

Bagaimana router mengambil keputusan penerusan paket (*packet forwarding*)?

```mermaid
graph TD
    A[Paket Masuk] --> B{Periksa IP Tujuan}
    B --> C[Cari di Tabel Routing]
    C --> D{Rute Ditemukan?}

    D -- Ya --> E[Tentukan Next Hop / Interface]
    D -- Tidak --> F{Ada Default Route?}

    F -- Ya --> G[Teruskan ke Default Gateway]
    F -- Tidak --> H[Buang Paket & Kirim Error ICMP]

    E --> I[Perbarui TTL & Enkapsulasi Ulang]
    G --> I
    I --> J[Kirim via Interface Keluar]

    subgraph "Pemrosesan Internal"
    C
    D
    F
    end
```

### 4. Praktikum Jaringan: Implementasi

- Pelajari rute manual pada [Konsep Static Routing](/guide/layer-3/static-routing) atau pertukaran rute otomatis pada [Konsep Dynamic Routing](/guide/layer-3/dynamic-routing).

::: tip Dukungan Multivendor Segera Hadir
Praktikum routing terapan tersedia di ekosistem [Cisco](/ecosystem/cisco/labs/routers/lab-01-static-routing) dan [MikroTik](/ecosystem/mikrotik/labs/routers/lab-01-static-routing). Materi vendor tambahan akan terus diperluas.
:::

<QuickQuiz topic="routing" />
