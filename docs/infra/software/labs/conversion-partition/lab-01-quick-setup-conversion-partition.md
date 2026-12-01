---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan cepat konversi partisi disk MBR ke GPT menggunakan utility diskpart sebelum instalasi Windows."
  - - meta
    - name: keywords
      content: "Diskpart, Konversi GPT, MBR ke GPT, Instalasi Windows, Partisi Disk, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Konversi Partisi Disk ke GPT - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Langkah mengonversi disk ke tabel partisi GPT menggunakan diskpart pada saat setup Windows."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/software/labs/conversion-partition/lab-01-quick-setup-conversion-partition"
---

# Lab 01: Konversi Partisi Disk ke GPT

## 1. Pengaturan Cepat

### Langkah 1.1: Konversi Disk via `diskpart`

::: warning Peringatan Penghapusan Data
Langkah berikut akan menghapus seluruh data dan tabel partisi pada **Disk 0**. Pastikan Anda memilih disk target yang kosong atau sudah dicadangkan.
:::

Buka Command Prompt saat berada di layar instalasi Windows (`Shift + F10`), lalu jalankan perintah berikut:

```bash
diskpart

# Tampilkan daftar disk yang terdeteksi untuk memastikan nomor disk target
list disk

select disk 0

# Menghapus tabel partisi lama secara menyeluruh
clean

# Mengonversi skema partisi menjadi GPT (UEFI)
convert gpt

exit
```

Setelah selesai, kembali ke layar pemilihan partisi Windows dan klik **Refresh**. Pilih **Unallocated Space** pada Disk 0 lalu klik **Next** agar Windows membuat partisi EFI dan sistem secara otomatis.
