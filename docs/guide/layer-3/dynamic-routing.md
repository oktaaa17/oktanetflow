---
outline: deep
---

# Dynamic Routing <Badge type="tip" text="beta" />

## Dynamic Routing

### 1. Konsep & Analogi

::: info Definisi Singkat
*Dynamic Routing* adalah metode ketika router menentukan jalur pengiriman paket secara otomatis dengan saling bertukar informasi topologi antar-router. Menggunakan protokol seperti OSPF atau EIGRP, router beradaptasi mandiri jika terjadi perubahan rute atau gangguan tautan.
:::

- **Analogi:** Seperti menggunakan navigasi GPS waktu nyata; apabila salah satu ruas jalan ditutup, sistem secara otomatis mencarikan jalur alternatif tercepat.
- **Karakteristik Utama:**
  - *Scalability* (Mudah diskalakan pada topologi besar dengan banyak perangkat).
  - *Adaptability* (Mampu melakukan konvergensi otomatis saat kondisi jalur berubah).

### 2. Anatomi Informasi Routing

*Fokus pada bagian penting:*

1. **Router ID:** Identitas unik setiap router di dalam protokol routing dinamis.
2. **Metric / Cost:** Nilai bobot untuk menghitung jalur terbaik dan terpendek.
3. **Adjacency / Neighbor Table:** Daftar router tetangga yang berhasil menjalin komunikasi protokol secara langsung.

### 3. Mekanisme Kerja

Bagaimana *Dynamic Routing* bertukar pembaruan rute antar-router?

```mermaid
graph TD
    R1((Router 1)) <-->|OSPF Hello| R2((Router 2))
    R2 <-->|OSPF Hello| R3((Router 3))
    R3 <-->|OSPF Hello| R1

    subgraph "Saling Bertukar Informasi"
    R1 -.->|Pembaruan Rute| R2
    R2 -.->|Pembaruan Rute| R3
    R3 -.->|Pembaruan Rute| R1
    end

    style R1 fill:#4CAF50,stroke:#333,color:#fff
    style R2 fill:#4CAF50,stroke:#333,color:#fff
    style R3 fill:#4CAF50,stroke:#333,color:#fff
```

### 4. Praktikum Jaringan: Implementasi

- **Cisco**: [Lab 02: Dasar Dynamic Routing](/ecosystem/cisco/labs/routers/lab-02-dynamic-routing-basic) & [Lab 03: Dynamic Routing Menengah (OSPF Multi-Area)](/ecosystem/cisco/labs/routers/lab-03-dynamic-routing-intermediate)
- **MikroTik**: [Lab 02: Dasar Dynamic Routing](/ecosystem/mikrotik/labs/routers/lab-02-dynamic-routing-basic)

::: tip Dukungan Multivendor Segera Hadir
Praktikum tambahan untuk vendor jaringan lainnya sedang disusun secara bertahap. Pantau terus pembaruan materi kami.
:::

<QuickQuiz topic="dynamic-routing" />
