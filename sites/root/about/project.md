---
outline: deep
---

# Arsitektur Oktaflow v2.0.0

Migrasi dari **`v1.0.0-beta`** ke **`v2.0.0`** memperkenalkan arsitektur **Single Codebase, Multi-Subdomain**:

- **Platform UI Terbagi:** Satu tema VitePress 2 + Tailwind CSS v4 + Reka UI (`SubdomainSwitcher`, `Study Studio`, 5 tema gradien, `Tour`, `Zen Mode`, dan `Support QRIS`).
- **Isolasi Berbasis Konten:** Setiap bidang memiliki sprite teman layar, daftar Lo-Fi, kamus istilah, kuis cepat, komparator CLI, dan peta jalan yang disesuaikan konteksnya.
- **Fallback Oktanetflow Utuh:** Seluruh konten asli `docs/` tetap berada di `net.oktaflow.web.id` dan `oktanetflow.vercel.app` tanpa perubahan struktur.
- **Dynamic Wildcard Binding:** Cloudflare DNS (`*`) + Cloudflare Worker memetakan seluruh `*.oktaflow.web.id` ke satu proyek Vercel tunggal.
