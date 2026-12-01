---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan lengkap inisialisasi dan konfigurasi Virtual Disk SSD/SATA melalui Dell PERC RAID Utility pada server PowerEdge R620/R630."
  - - meta
    - name: keywords
      content: "Dell R620, Dell R630, SSD, SATA, Penyimpanan, RAID, PERC H730, Proxmox, Linux, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 03: Inisialisasi Penyimpanan SSD/SATA - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Langkah membuat Virtual Disk dan inisialisasi drive fisik pada Dell PowerEdge R620/R630."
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
      content: "Lab 03: Inisialisasi Penyimpanan SSD/SATA - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/server/labs/dell-r620-r630/lab-03-initialize-storage-ssd-sata"
---

# Lab 03: Inisialisasi Penyimpanan SSD/SATA

## 1. Prasyarat

- Server Dell PowerEdge R620 atau R630
- Akses fisik konsol atau antarmuka iDRAC
- Drive SSD dan/atau SATA telah terpasang pada slot *drive bay*
- Kesiapan instalasi Proxmox VE atau Debian (lihat Lab 01 dan Lab 02)

## 2. Konfigurasi Virtual Disk

### Langkah 2.1: Masuk ke System Setup

```text
CTRL + ALT + DEL
Tekan F2
Pilih System Setup
```

### Langkah 2.2: Akses Utilitas Konfigurasi RAID

```text
Devices Settings
Dell PERC <PERC H730 Mini> Configuration Utility
Buka tab "Main Menu"
```

### Langkah 2.3: Buat Virtual Disk Baru

```text
Configuration Management > Create Virtual Disks
Pilih level RAID (misalnya RAID 0/1/10 sesuai kebutuhan)
Pilih "Select Physical Disks"
```

### Langkah 2.4: Pilih Drive Fisik

```text
Choose Physical Disks > Centang drive target lalu pilih Apply Changes
```

### Langkah 2.5: Inisialisasi / Format Perangkat Keras

```text
Create Virtual Disks > Confirmation > Format / Initialize Hardware
```

## 3. Verifikasi

- **Pemeriksaan 1:** Buka `Main Menu > Virtual Disk Management`.
- **Pemeriksaan 2:** Pastikan seluruh *virtual disk* berstatus **Ready** atau **Optimal**.
- **Pemeriksaan 3:** Simpan perubahan dan keluar dari menu BIOS/UEFI.
