---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan lengkap instalasi Ubuntu Server Cloud Image di Proxmox VE termasuk konfigurasi Cloud-Init dan perluasan ukuran partisi root (growpart & resize2fs)."
  - - meta
    - name: keywords
      content: "Ubuntu Cloud Image, Proxmox VE, Cloud-Init, growpart, resize2fs, VM Template, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 02: Instalasi Ubuntu Cloud di Proxmox - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Cara mengimpor Ubuntu Cloud qcow2 di Proxmox, menyetel Cloud-Init, dan memperluas partisi disk."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/vm/labs/proxmox/lab-02-ubuntu-cloud-on-proxmox"
---

# Lab 02: Instalasi Ubuntu Server Cloud di Proxmox

## 1. Prasyarat dan Persiapan Image

### Langkah 1: Prasyarat

- Pastikan [Proxmox VE](https://www.proxmox.com/en/) sudah terpasang dan berjalan di server Anda.

### Langkah 2: Unduh Disk Image QCOW2

- Salin tautan citra disk QCOW2 dari repositori resmi [Ubuntu Cloud Images](https://cloud-images.ubuntu.com/noble/current/).

#### Langkah 2.1: Impor Disk Image ke Proxmox

```bash
root@pve01:~# cd /dev/pve
root@pve01:/dev/pve# wget https://cloud-images.ubuntu.com/noble/current/noble-server-cloudimg-amd64.img
root@pve01:/dev/pve# qm importdisk <vmid> <nama-image> <storage>
```

::: info Catatan
Di antarmuka web Proxmox, buat VM baru terlebih dahulu tanpa disk sebelum menjalankan `qm importdisk`.
:::

## 2. Konfigurasi VM di Proxmox

### Langkah 2.1: Penetapan Disk Image

```text
VM > Hardware > Disks > Unused Disk > Attach ke VM (local-vmid-disk-id)
```

### Langkah 2.2: Urutan Boot (*Boot Order*)

```text
VM > Options > Boot Order > Order 1 > local-vmid-disk-id
```

::: tip Tips Konfigurasi
Pastikan disk hasil impor berada di urutan pertama dan nonaktifkan centang *bootable* pada perangkat lain.
:::

### Langkah 2.3: Konfigurasi Perangkat Keras & Cloud-Init

```text
VM > Hardware > Processors > x86-64-v2
VM > Hardware > Add > Serial Port
VM > Hardware > Add > CloudInit Drive
```

### Langkah 2.4: Pengaturan Cloud-Init

```text
VM > Cloud-Init > Add > User & Password
VM > Cloud-Init > IP Config > Tetapkan alamat IP statis
VM > Cloud-Init > Regenerate Image
```

::: info Catatan
Lakukan `ping` ke kandidat IP di jaringan Anda terlebih dahulu untuk memastikan alamat IP statis belum dipakai perangkat lain.
:::

### Langkah 2.5: Perluasan Partisi Disk di Dalam Guest

Setelah memperbesar kapasitas disk dari `VM > Hardware > Hard Disk > Disk Action > Resize`, jalankan `growpart` dan `resize2fs` di dalam VM Ubuntu:

```bash
root@ubuntu-server24:~# lsblk
NAME    MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS
sda       8:0    0  3.5G  0 disk
├─sda1    8:1    0  2.5G  0 part /
├─sda14   8:14   0    4M  0 part
├─sda15   8:15   0  106M  0 part /boot/efi
└─sda16 259:0    0  913M  0 part /boot
sr0      11:0    1    4M  0 rom
sr1      11:1    1 1024M  0 rom

root@ubuntu-server24:~# df -h
Filesystem      Size  Used Avail Use% Mounted on
tmpfs           197M  1.1M  196M   1% /run
/dev/sda1       2.4G  2.3G  115M  96% /
tmpfs           984M     0  984M   0% /dev/shm
tmpfs           5.0M     0  5.0M   0% /run/lock
/dev/sda16      881M  117M  703M  15% /boot
/dev/sda15      105M  6.2M   99M   6% /boot/efi
tmpfs           197M   12K  197M   1% /run/user/0

root@ubuntu-server24:~# growpart /dev/sda 1
CHANGED: partition=1 start=2099200 old: size=5240799 end=7339998 new: size=9435103 end=11534302

root@ubuntu-server24:~# resize2fs /dev/sda1
resize2fs 1.47.0 (5-Feb-2023)
Filesystem at /dev/sda1 is mounted on /; on-line resizing required
old_desc_blocks = 1, new_desc_blocks = 1
The filesystem on /dev/sda1 is now 1179387 (4k) blocks long.

root@ubuntu-server24:~# df -h
Filesystem      Size  Used Avail Use% Mounted on
tmpfs           197M  1.1M  196M   1% /run
/dev/sda1       4.3G  2.3G  2.1G  53% /
```

::: info Catatan Keamanan
Selalu buat *Snapshot* VM (`VM > Snapshots > Take Snapshot`) sebelum mengubah ukuran disk atau partisi sistem.
:::

## 3. Verifikasi

- **Pemeriksaan 1:** Apakah VM dapat menyala (*boot*) tanpa galat?
- **Pemeriksaan 2:** Apakah server Ubuntu dapat dihubungi melalui SSH?
