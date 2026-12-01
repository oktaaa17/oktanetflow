---
outline: deep
head:
  - - meta
    - name: description
      content: "Complete guide to deploying Ubuntu Server Cloud Images on Proxmox VE with Cloud-Init provisioning and root partition expansion via growpart and resize2fs."
  - - meta
    - name: keywords
      content: "Ubuntu Cloud Image, Proxmox VE, Cloud-Init, growpart, resize2fs, VM Template, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 02: Ubuntu Cloud on Proxmox - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Import Ubuntu Cloud qcow2 images into Proxmox, configure Cloud-Init, and expand guest partitions safely."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/infra/vm/labs/proxmox/lab-02-ubuntu-cloud-on-proxmox"
---

# Lab 02: Ubuntu Server Cloud on Proxmox

## 1. Prerequisites and Image Preparation

### Step 1: Prerequisites

- Ensure [Proxmox VE](https://www.proxmox.com/en/) is installed and running on your host server.

### Step 2: Download the QCOW2 Disk Image

- Copy the latest QCOW2 disk image link from [Ubuntu Cloud Images](https://cloud-images.ubuntu.com/noble/current/).

#### Step 2.1: Import the Disk Image into Proxmox

```bash
root@pve01:~# cd /dev/pve
root@pve01:/dev/pve# wget https://cloud-images.ubuntu.com/noble/current/noble-server-cloudimg-amd64.img
root@pve01:/dev/pve# qm importdisk <vmid> <image_name> <storage>
```

::: info Note
Create the VM without an initial disk inside Proxmox before importing the cloud image.
:::

## 2. Configure the VM in Proxmox

### Step 2.1: Attach the Imported Disk

```text
VM > Hardware > Disks > Unused Disk > Attach to VM (local-vmid-disk-id)
```

### Step 2.2: Set Boot Order

```text
VM > Options > Boot Order > Order 1 > local-vmid-disk-id
```

::: tip Configuration Tip
Confirm the imported disk is at Boot Order #1 and uncheck unused bootable devices.
:::

### Step 2.3: Hardware & Serial Console

```text
VM > Hardware > Processors > x86-64-v2
VM > Hardware > Add > Serial Port
VM > Hardware > Add > CloudInit Drive
```

### Step 2.4: Cloud-Init Configuration

```text
VM > Cloud-Init > Add > User & Password
VM > Cloud-Init > IP Config > Assign static IPv4 address
VM > Cloud-Init > Regenerate Image
```

::: info Note
Ping your candidate static IP first to confirm no other host on the subnet is already using it.
:::

### Step 2.5: Expand Root Partition Inside the Guest

After enlarging the virtual disk under `VM > Hardware > Hard Disk > Disk Action > Resize`, grow the partition and filesystem inside Ubuntu:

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

::: info Safety Note
Always take a VM snapshot (`VM > Snapshots > Take Snapshot`) before resizing disks or partitions.
:::

## 3. Verification

- **Check 1:** Does the Ubuntu VM boot cleanly?
- **Check 2:** Can you connect to the server over SSH using the configured Cloud-Init credentials?
