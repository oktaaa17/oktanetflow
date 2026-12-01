---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan cepat setup OpenVPN Client dan mounting storage CIFS/Samba di Ubuntu 24.04 untuk akses konfigurasi dan backup jaringan."
  - - meta
    - name: keywords
      content: "OpenVPN, Ubuntu 24.04, CIFS Utils, Samba Share, Mounting Network Drive, Lab Jaringan, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Pengaturan Cepat OpenVPN & Mounting CIFS - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Pelajari cara memasang klien OpenVPN, mengamankan kredensial fstab, dan me-mount direktori share CIFS di Linux."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/software/labs/open-vpn/lab-01-quick-setup-open-vpn"
---

# Lab 01: Pengaturan Cepat OpenVPN

## 1. Prasyarat dan Instalasi

### Langkah 1: Prasyarat

- Pastikan tersedia server berbagi berkas [Samba/CIFS (Windows Share)](https://aws.amazon.com/id/compare/the-difference-between-nfs-smb/) di jaringan Anda serta mesin Ubuntu 24.04.

### Langkah 2: Instalasi Paket

- Lihat dokumentasi resmi [OpenVPN Linux Client](https://openvpn.net/community-docs/openvpn-client-for-linux.html), lalu pasang paket yang diperlukan:

```bash
# Pada Ubuntu 24.04
sudo apt update
sudo apt install openvpn -y
sudo apt install cifs-utils -y # Dukungan mount share CIFS/SMB
sudo mkdir -p /media/nfs_backup
```

#### Langkah 2.1: Konfigurasi Kredensial & `/etc/fstab`

Simpan kredensial Samba di file terpisah dengan izin terbatas (`600`):

```bash
sudo nano /etc/v-credentials
```

Isi berkas kredensial:

```text
username=<username-anda>
password=<password-anda>
```

Kunci izin berkas lalu tambahkan entri *mount* ke `/etc/fstab`:

```bash
sudo chmod 600 /etc/v-credentials
sudo nano /etc/fstab
```

Tambahkan baris berikut ke `/etc/fstab`:

```text
//<cifs-ip>/privshare  /media/nfs_backup  cifs  credentials=/etc/v-credentials,iocharset=utf8,uid=1000,gid=1000,file_mode=0777,dir_mode=0777,_netdev  0  0
```

#### Langkah 2.2: Uji Mount & Salin Profil OpenVPN

```bash
sudo mount -a
sudo cp "/media/nfs_backup/<folder-anda>/<subfolder>/file.ovpn" /etc/openvpn/client/
```

Masukkan kredensial VPN apabila profil memintanya saat dijalankan.

## 2. Verifikasi

- **Pemeriksaan 1:** Apakah *share* CIFS berhasil ter-*mount* pada `/media/nfs_backup` dan berkas `.ovpn` berada di `/etc/openvpn/client/`?
- **Pemeriksaan 2:** Apakah koneksi OpenVPN client berhasil tersambung?
