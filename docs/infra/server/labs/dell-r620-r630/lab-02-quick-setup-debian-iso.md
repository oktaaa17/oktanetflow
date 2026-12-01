---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan cepat instalasi sistem operasi Debian melalui iDRAC Virtual Media serta konfigurasi repositori APT pada server Dell PowerEdge R620/R630."
  - - meta
    - name: keywords
      content: "Dell R620, Dell R630, Debian ISO, iDRAC Virtual Media, APT Sources List, OpenSSH, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 02: Persiapan ISO Debian (Dell R620/R630) - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Instalasi Debian via iDRAC Virtual Media dan penyiapan sources.list serta layanan SSH."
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
      content: "Lab 02: Persiapan ISO Debian (Dell R620/R630) - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/server/labs/dell-r620-r630/lab-02-quick-setup-debian-iso"
---

# Lab 02: Persiapan & Instalasi ISO Debian via iDRAC

## 1. Pengaturan Jaringan iDRAC

1. Nyalakan server -> tekan **F2** saat POST -> masuk ke *System Setup*.
2. Buka menu **iDRAC Settings › Network › IPv4 Settings**.
3. Tetapkan alamat IP statis:
   ```text
   IP Address  : 192.168.x.x
   Subnet Mask : 255.255.255.0
   Gateway     : 192.168.x.1
   ```
4. Terapkan perubahan (*Apply*) -> mulai ulang (*reboot*) -> akses antarmuka web di `https://<idrac-ip>`.

> Kredensial bawaan: `root / calvin` — segera ubah setelah login pertama.

---

## 2. Instalasi Debian melalui Virtual Media iDRAC

1. Buka **Virtual Console › Virtual Media › Connect Virtual Media**.
2. Kaitkan berkas `.iso` Debian melalui **Map CD/DVD**.
3. Atur **Next Boot › Virtual CD/DVD/ISO** (mode *one-shot*, bukan permanen).
4. Mulai ulang server -> tekan **F11** -> pilih **Virtual Optical Drive**.
5. Ikuti panduan instalasi Debian -> tetapkan IP manajemen, *gateway*, dan DNS -> *reboot*.

> Gunakan mode *one-shot boot* agar server tidak mengulang *boot* dari ISO setelah instalasi selesai.

## 3. Konfigurasi Daftar Sumber APT Debian

Sesuaikan `/etc/apt/sources.list` berdasarkan versi Debian yang dipasang, lalu pasang OpenSSH Server:

```bash
# Debian 12 (Bookworm)
echo "deb http://deb.debian.org/debian bookworm main" > /etc/apt/sources.list

# Atau Debian 13 (Trixie)
echo "deb http://deb.debian.org/debian trixie main" > /etc/apt/sources.list

apt update
apt install openssh-server -y
```

## 4. Verifikasi

- [ ] Antarmuka web iDRAC dapat diakses melalui `https://<idrac-ip>`
- [ ] Layanan SSH pada server Debian aktif dan dapat dihubungi melalui port `22`
- [ ] Pembaruan repositori `apt update` berjalan tanpa galat
