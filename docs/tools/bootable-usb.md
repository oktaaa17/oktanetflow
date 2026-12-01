---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan lengkap pembuatan Bootable USB OS Installer menggunakan Rufus beserta pengaturan BIOS dan partisi instalasi Windows."
  - - meta
    - name: keywords
      content: "Rufus, Bootable USB, OS Installer, Instalasi Windows, Pengaturan BIOS, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Panduan Alat: Bootable USB OS Installer - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Langkah membuat flashdisk bootable menggunakan Rufus dan melakukan instalasi sistem operasi pada perangkat baru."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/tools/rufus.png"
  - - meta
    - name: "twitter:card"
      content: "summary_large_image"
  - - meta
    - name: "twitter:title"
      content: "Panduan Alat: Bootable USB OS Installer - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/tools/bootable-usb"
---

# Panduan Alat: Bootable USB OS Installer

## 1. Prasyarat dan Persiapan

### Langkah 1: Prasyarat

- Pastikan aplikasi [Rufus](https://rufus.ie/id/) sudah terpasang di komputer Anda.
- Siapkan flashdisk USB berkapasitas memadai (disarankan minimal 16 GB).

### Langkah 2: Persiapan Berkas ISO

- Unduh berkas citra sistem operasi ([ISO Windows 11](https://www.nesabamedia.com/download-windows-11-iso/) atau sumber resmi Microsoft) dan pastikan format berkas berakhiran `.iso`.

#### Langkah 2.1: Membuat Media Bootable dengan Rufus

Pastikan konfigurasi perangkat, skema partisi (GPT/UEFI atau MBR/BIOS), dan sistem berkas sesuai gambar di bawah ini sebelum memulai proses penulisan ke flashdisk:

![Konfigurasi Rufus](/tools/rufus.png)

## 2. Konfigurasi pada Perangkat Tujuan

### Langkah 2.1: Pemeriksaan Perangkat Keras

- Pastikan flashdisk *bootable* sudah terhubung ke port USB perangkat tujuan.
- Pastikan perangkat tujuan memiliki penyimpanan SSD atau HDD yang siap dipartisi.

### Langkah 2.2: Pengaturan Urutan Boot di BIOS

```text
Tekan tombol F2 (atau Del/F10 sesuai vendor) saat menyalakan perangkat, lalu masuk ke "BIOS Setup".
Buka menu Boot > Drive Order, dan posisikan USB Installer sebagai perangkat boot urutan pertama.
```

::: info Catatan
Beberapa perangkat modern dapat mendeteksi dan melakukan *boot* dari flashdisk *installer* secara otomatis tanpa mengubah urutan BIOS secara permanen (melalui tombol *Boot Menu* seperti `F12` atau `Esc`).
:::

### Langkah 2.3: Pengaturan Partisi Disk

![Pengaturan Partisi Instalasi](/tools/partition.png)

::: info Catatan
Pilih partisi berkapasitas terbesar yang ditujukan untuk sistem operasi, klik **Apply** bila diminta, lalu lanjutkan proses instalasi.
:::

### Langkah 2.4: Proses Instalasi Windows

::: info Catatan
Ikuti panduan instalasi di layar hingga proses penyalinan selesai.
Setelah perangkat melakukan *restart* pertama dan layar awal penyiapan muncul, cabut flashdisk *bootable* agar perangkat tidak mengulang *booting* dari USB.
:::

## 3. Verifikasi

- **Pemeriksaan 1:** Apakah sistem operasi Windows dapat melakukan *startup* secara normal dari SSD/HDD?
- **Pemeriksaan 2:** Apakah terdapat pesan galat (*error*) selama proses instalasi maupun setelah masuk ke desktop?
