---
outline: deep
---

# Static Routing <Badge type="tip" text="beta" />

## Static Routing

### 1. Konsep & Analogi

::: info Definisi Singkat
*Static Routing* adalah metode konfigurasi rute jaringan di mana administrator mengisi tabel routing secara manual. Router tidak mencari jalur sendiri; ia hanya mengirim paket melalui jalur tetap yang telah ditentukan.
:::

- **Analogi:** Bayangkan Anda seorang kurir di perumahan baru yang belum terdaftar di aplikasi peta, lalu Anda diberi instruksi tertulis: *"Jika ingin mengantar ke Blok A, wajib melewati Jalan Melati."*
- **Karakteristik Utama:**
  - *Low Resource Utilization* (Penggunaan CPU dan memori sangat ringan karena tidak ada pertukaran protokol routing).
  - *Fixed Routing* (Jalur selalu tetap sesuai konfigurasi administrator kecuali diubah manual).

### 2. Anatomi Entri Rute Statis

*Fokus pada bagian penting:*

1. **Network Address:** Alamat jaringan (*Network ID*) tujuan.
2. **Subnet Mask:** Masker jaringan yang menentukan panjang prefix jaringan tujuan.
3. **Next Hop / Exit Interface:** Alamat IP router tetangga berikutnya atau antarmuka keluar yang dituju.

### 3. Mekanisme Kerja

Bagaimana *Static Routing* meneruskan paket antar jaringan?

```mermaid
graph LR
    subgraph LAN_A [Jaringan 192.168.1.0/24]
        PC1[PC-A]
    end

    PC1 --- R1[Router A]

    R1 -- "Rute Statis: 192.168.2.0/24 via 10.10.10.2" --> R2[Router B]

    R2 --- PC2[PC-B]

    subgraph LAN_B [Jaringan 192.168.2.0/24]
        PC2
    end

    style R1 fill:#f96,stroke:#333,stroke-width:2px
    style R2 fill:#f96,stroke:#333,stroke-width:2px
    style LAN_A fill:#e1f5fe,stroke:#01579b
    style LAN_B fill:#e1f5fe,stroke:#01579b
```

### 4. Praktikum Jaringan: Implementasi

- **Cisco**: [Lab 01: Dasar Static Routing](/ecosystem/cisco/labs/routers/lab-01-static-routing)
- **MikroTik**: [Lab 01: Dasar Static Routing](/ecosystem/mikrotik/labs/routers/lab-01-static-routing)

::: tip Dukungan Multivendor Segera Hadir
Praktikum tambahan untuk vendor lain sedang dalam tahap penyusunan. Gunakan tautan Cisco dan MikroTik di atas untuk mulai berlatih.
:::

<QuickQuiz topic="static-routing" />
