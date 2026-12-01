---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan cepat mengunduh dan memasang Microsoft Office LTSC menggunakan Office Deployment Tool (ODT) dan Office Customization Tool."
  - - meta
    - name: keywords
      content: "Microsoft Office, Office Deployment Tool, ODT, Office LTSC 2021, configuration.xml, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Instalasi Cepat Microsoft Office - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Cara mengonfigurasi file XML dan memasang paket Microsoft Office melalui Office Deployment Tool."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/software/labs/microsoft-office/lab-01-quick-setup-microsoft-office"
---

# Lab 01: Instalasi Cepat Microsoft Office

## 1. Prasyarat dan Persiapan

### Langkah 1: Prasyarat

- Unduh dan ekstrak [Office Deployment Tool (ODT)](https://www.microsoft.com/en-us/download/details.aspx?id=49117#page-top).
- Siapkan direktori kerja khusus, misalnya `C:\Install Office`.

### Langkah 2: Buat Konfigurasi Instalasi

- Kunjungi [Office Customization Tool](https://config.office.com/deploymentsettings) lalu sesuaikan parameter berikut:

```text
Architecture     : 64-bit (x64)
Office Suite     : Office LTSC Professional Plus 2021
Apps             : Nonaktifkan aplikasi yang tidak diperlukan
Primary Language : English (United States) / sesuai kebutuhan
Export Format    : Office Open XML Format (configuration.xml)
```

::: info Catatan
Pastikan berkas `configuration.xml` dan berkas `setup.exe` hasil ekstraksi Office Deployment Tool berada di dalam folder yang sama (`C:\Install Office`).
:::

#### Langkah 2.1: Menjalankan Pengunduhan & Instalasi

Buka Command Prompt sebagai Administrator lalu jalankan:

```bash
cd "C:\Install Office"
setup /download configuration.xml
setup /configure configuration.xml
```

## 2. Verifikasi

- **Pemeriksaan 1:** Apakah `configuration.xml` dan `setup.exe` tersimpan bersama di `C:\Install Office`?
- **Pemeriksaan 2:** Apakah aplikasi Office berhasil terpasang dan dapat dibuka dari Start Menu?
