---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan optimasi konfigurasi Ubuntu 24.04 pada perangkat keras lama dengan membatasi intel_idle.max_cstate dan menonaktifkan Wayland pada GDM3."
  - - meta
    - name: keywords
      content: "Ubuntu 24.04, Perangkat Keras Lama, GRUB, intel_idle.max_cstate, GDM3, Wayland, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Konfigurasi Ubuntu 24.04 untuk Perangkat Keras Lama - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Cara mengatasi masalah hang atau grafis di Ubuntu 24.04 pada prosesor dan perangkat keras lawas."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/linux/labs/ubuntu/lab-01-quick-ubuntu-2404-configuration-for-oldest-hardware"
---

# Lab 01: Konfigurasi Cepat Ubuntu 24.04 untuk Perangkat Keras Lama

## 1. Penyesuaian Awal untuk Ubuntu 24.04

### Langkah 1.1: Batasi C-State Kernel pada GRUB & Nonaktifkan Wayland di GDM3

Buka terminal dan terapkan penyesuaian konfigurasi berikut:

```bash
sudo nano /etc/default/grub
# Ubah baris GRUB_CMDLINE_LINUX_DEFAULT menjadi:
GRUB_CMDLINE_LINUX_DEFAULT="quiet splash intel_idle.max_cstate=1"

sudo update-grub
sudo reboot
```

Jika lingkungan desktop mengalami kendala grafis di Wayland, nonaktifkan Wayland pada GDM3:

```bash
sudo nano /etc/gdm3/custom.conf
# Aktifkan baris berikut:
WaylandEnable=false

sudo systemctl restart gdm3
```
