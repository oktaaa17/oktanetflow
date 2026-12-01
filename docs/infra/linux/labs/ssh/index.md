---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan praktis konfigurasi kunci SSH Ed25519 dan pengamanan layanan OpenSSH di Linux."
  - - meta
    - name: keywords
      content: "SSH, Ed25519, authorized_keys, Linux, OpenSSH, Pengamanan Server, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Pengaturan SSH di Linux - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Cara membuat keypair SSH Ed25519, mengatur izin authorized_keys, dan mengamankan sshd_config."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/linux/labs/ssh/index"
---

# Pengaturan SSH

## 1. Instalasi & Konfigurasi Kunci SSH

### Langkah 1.1: Buat Pasangan Kunci Ed25519 & Daftarkan ke `authorized_keys`

```bash
ssh-keygen -t ed25519 -C "email-anda@example.com"
cat ~/.ssh/id_ed25519.pub

# Pastikan direktori ~/.ssh tersedia
mkdir -p ~/.ssh

# Buka berkas authorized_keys lalu tempelkan kunci publik (.pub)
nano ~/.ssh/authorized_keys

# Tetapkan izin akses ketat agar SSH menerima kunci publik
chmod 700 ~/.ssh
chmod 600 ~/.ssh/authorized_keys

sudo systemctl restart ssh
```

::: info Pengamanan Tambahan di `sshd_config`
Periksa direktori konfigurasi `/etc/ssh/sshd_config.d/*.conf` atau sunting berkas utama `/etc/ssh/sshd_config`:

```bash
sudo nano /etc/ssh/sshd_config
```

Disarankan untuk menonaktifkan autentikasi kata sandi (`PasswordAuthentication no`) setelah memastikan login menggunakan kunci SSH berjalan lancar.
:::
