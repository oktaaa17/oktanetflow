---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan lengkap konfigurasi RDP Wrapper pada Windows 10/11 Home agar mendukung koneksi Remote Desktop (RDP)."
  - - meta
    - name: keywords
      content: "RDP Wrapper, Remote Desktop Windows Home, Konfigurasi RDP, Windows App Android, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Panduan Alat: Konfigurasi RDP Wrapper - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Langkah instalasi, pembaruan file rdpwrap.ini, dan verifikasi koneksi RDP menggunakan RDP Wrapper."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/tools/RDP_STATUS.png"
  - - meta
    - name: "twitter:card"
      content: "summary_large_image"
  - - meta
    - name: "twitter:title"
      content: "Panduan Alat: Konfigurasi RDP Wrapper - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/tools/rdp-wrapper"
---

# Panduan Alat: Konfigurasi RDP Wrapper

## 1. Prasyarat dan Instalasi

### Langkah 1: Prasyarat

- Pastikan perangkat Anda menggunakan edisi Windows yang belum mendukung RDP secara bawaan (seperti Windows 10/11 Home Edition).

![Pemeriksaan Sistem RDP](/tools/rdp_system.png)

::: info Catatan
Jika edisi Windows Anda (seperti Pro atau Enterprise) sudah mendukung RDP secara bawaan, panduan ini tidak diperlukan.
:::

### Langkah 2: Instalasi

- Unduh [RDP Wrapper](https://github.com/stascorp/rdpwrap/releases/tag/v1.6.2).
- Pada perangkat Android, unduh aplikasi [Windows App](https://play.google.com/store/apps/details?id=com.microsoft.rdc.androidx&hl=id) untuk pengujian koneksi RDP.
- Siapkan file konfigurasi `.ini` terbaru dari repositori [sebaxakerhtc rdpwrap.ini](https://github.com/sebaxakerhtc/rdpwrap.ini/blob/master/rdpwrap.ini).

::: info Catatan
Windows Defender Firewall atau proteksi antivirus dapat memunculkan peringatan saat instalasi. Izinkan aplikasi berjalan jika Anda memverifikasi sumber berkasnya.
:::

#### Langkah 2.1: Ekstrak dan Jalankan RDP Wrapper

Jalankan `install.bat` sebagai Administrator, lalu perbarui file konfigurasi melalui Command Prompt (Administrator):

```bash
install.bat

# Melalui CMD sebagai Administrator:
cd "C:\Program Files\RDP Wrapper"
notepad rdpwrap.ini
```

Tempelkan isi konfigurasi dari `rdpwrap.ini` pada langkah sebelumnya, simpan berkas, lalu mulai ulang (*restart*) perangkat Anda.

#### Langkah 2.2: Verifikasi Status RDP Wrapper

Setelah perangkat menyala kembali, buka `RDPConf.exe` dan pastikan seluruh status terlihat seperti berikut:

![Verifikasi Status RDPConf](/tools/RDP_STATUS.png)

## 3. Panduan Pengujian

### Langkah 1: Dapatkan Alamat IPv4 Perangkat

1. Buka **Network & Internet Settings** -> **Advanced network settings** -> **Network connections** untuk melihat informasi antarmuka aktif.
2. Catat alamat **IPv4** perangkat Windows Anda (atau jalankan `ipconfig` di Command Prompt).

### Langkah 2: Koneksi via Windows App di Android

Buka aplikasi **Windows App** pada Android, lalu tambahkan koneksi baru:

```text
Devices > Add > PC Connections
PC NAME: <Alamat IPv4 perangkat Anda>
```

## 4. Verifikasi

- **Pemeriksaan 1:** Apakah aplikasi Windows App berhasil terhubung ke sesi desktop Windows?
- **Pemeriksaan 2:** Apakah status pada `RDPConf` menunjukkan **Fully supported** (*Running* dan *Listening*)?
