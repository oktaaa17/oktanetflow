---
outline: deep
head:
  - - meta
    - name: description
      content: "Kalkulator Detail VLSM IPv4 interaktif dari Oktanetflow untuk menghitung pembagian subnet optimal, peta blok CIDR, representasi biner, serta snippet CLI Cisco & MikroTik."
  - - meta
    - name: keywords
      content: "Kalkulator VLSM, Subnetting IPv4, CIDR Calculator, Subnet Mask, Wildcard Mask, Cisco IOS, MikroTik, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Kalkulator Detail VLSM IPv4 - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Alat perancangan alokasi subnet Variable Length Subnet Masking (VLSM) lengkap dengan peta ruang alamat, inspeksi biner, dan ekspor konfigurasi."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - meta
    - name: "twitter:card"
      content: "summary_large_image"
  - - meta
    - name: "twitter:title"
      content: "Kalkulator Detail VLSM IPv4 - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/tools/vlsm"
---

# Kalkulator Detail VLSM IPv4

**Variable Length Subnet Masking (VLSM)** memungkinkan administrator jaringan membagi satu blok alamat IP besar (*Major Network*) menjadi beberapa subnet dengan ukuran berbeda sesuai kebutuhan masing-masing segmen tanpa membuang banyak alamat IP.

<VlsmCalc />

## Cara Kerja Alokasi VLSM (*Largest-First*)

Agar seluruh blok subnet tersusun rapat tanpa saling tumpang tindih (*overlapping*), kalkulator ini mengikuti prosedur standar VLSM:

1. **Urutkan Kebutuhan Host dari Terbesar ke Terkecil:** Segmen dengan kebutuhan host terbanyak dialokasikan lebih dahulu agar batas blok biner tetap selaras.
2. **Hitung Bit Host Minimum:** Tentukan nilai `n` terkecil yang memenuhi `2^n - 2 >= jumlah_host` (untuk mengakomodasi alamat *Network ID* dan *Broadcast*).
3. **Alokasi Berurutan (*Contiguous*):** Setiap subnet berikutnya dimulai tepat setelah alamat *Broadcast* subnet sebelumnya.
4. **Deteksi Link Point-to-Point (`/30` vs `/31`):** Secara bawaan link antar-router menggunakan `/30` (`2` host usable + network + broadcast). Anda dapat mengaktifkan opsi **RFC 3021 (`/31`)** untuk efisiensi link router-ke-router modern.

::: tip Catatan Efisiensi Alamat
Jika terdapat sisa ruang pada jaringan utama setelah semua subnet dialokasikan, lihat bagian **Blok CIDR Tersedia** pada peta ruang alamat untuk mengetahui blok siap pakai bagi ekspansi jaringan di masa mendatang.
:::

## Referensi Cepat Prefix CIDR

| Prefix | Subnet Mask | Wildcard Mask | Total Alamat | Host Usable | Penggunaan Umum |
| :--- | :--- | :--- | ---: | ---: | :--- |
| `/22` | `255.255.252.0` | `0.0.3.255` | 1.024 | 1.022 | Jaringan kampus / gedung besar |
| `/23` | `255.255.254.0` | `0.0.1.255` | 512 | 510 | Kantor cabang menengah |
| `/24` | `255.255.255.0` | `0.0.0.255` | 256 | 254 | VLAN pengguna / departemen standar |
| `/25` | `255.255.255.128` | `0.0.0.127` | 128 | 126 | Segmen LAN menengah |
| `/26` | `255.255.255.192` | `0.0.0.63` | 64 | 62 | Lab, kelas, atau klaster server |
| `/27` | `255.255.255.224` | `0.0.0.31` | 32 | 30 | Tim kecil atau DMZ |
| `/28` | `255.255.255.240` | `0.0.0.15` | 16 | 14 | Manajemen infrastruktur / OOB |
| `/29` | `255.255.255.248` | `0.0.0.7` | 8 | 6 | Segmen transit kecil |
| `/30` | `255.255.255.252` | `0.0.0.3` | 4 | 2 | Link Point-to-Point klasik |
| `/31` | `255.255.255.254` | `0.0.0.1` | 2 | 2 | Point-to-Point modern (RFC 3021) |
| `/32` | `255.255.255.255` | `0.0.0.0` | 1 | 1 | Host tunggal / Loopback router |
