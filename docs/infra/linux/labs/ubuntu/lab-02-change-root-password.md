---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan praktis mengubah dan memulihkan kata sandi root di Ubuntu/Debian melalui mode init=/bin/bash pada menu GRUB."
  - - meta
    - name: keywords
      content: "Ubuntu, Kata Sandi Root, Linux, Sudo, Reset Password, GRUB, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 02: Ubah Kata Sandi Root Ubuntu - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Langkah aman mengganti dan memverifikasi kata sandi pengguna root pada Ubuntu Server."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/linux/labs/ubuntu/lab-02-change-root-password"
---

# Lab 02: Ubah Kata Sandi Root

## 1. Prasyarat

- Memiliki mesin dengan distribusi Linux berbasis `.deb` (seperti Ubuntu atau Debian) serta akses konsol boot.

## 2. Konfigurasi

### 2.1 Masuk ke Menu Edit GRUB

```text
CTRL + ALT + DEL

Pada Menu Boot GRUB > Pilih "Advanced options for Ubuntu"
Tekan tombol e
```

### 2.2 Ubah Parameter Boot Kernel

Tambahkan `init=/bin/bash` pada akhir baris `linux /vmlinuz...`:

```bash
/vmlinuz... root=/dev/sda2 ro quiet init=/bin/bash
```

### 2.3 Mount File System dalam Mode Baca-Tulis & Ubah Password

```bash
mount -o remount,rw /
passwd root

sync
# Tekan CTRL + ALT + DEL atau jalankan reboot -f
```

## 3. Verifikasi dan Pengujian

### 3.1 Verifikasi Kata Sandi Baru

Uji login sebagai `root` untuk memastikan kata sandi baru berfungsi:

```bash
su -
```

Masukkan kata sandi baru. Apabila berhasil, prompt terminal akan berubah menjadi `root@hostname`.

### 3.2 Periksa Status Pengguna Root

```bash
sudo passwd -S root
```

Keluaran perintah akan menampilkan status kata sandi `root`:

```text
root P 01/01/2026 0 99999 7 -1
```

Keterangan status:
- `P` = Kata sandi aktif (*Password active*)
- `L` = Akun dikunci (*Password locked*)
- `NP` = Belum memiliki kata sandi (*No password set*)
