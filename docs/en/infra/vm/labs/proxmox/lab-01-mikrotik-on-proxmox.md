---
outline: deep
head:
  - - meta
    - name: description
      content: "Complete guide to deploying MikroTik RouterOS CHR (Cloud Hosted Router) on Proxmox VE with qm importdisk and boot-order configuration."
  - - meta
    - name: keywords
      content: "MikroTik RouterOS, CHR, Proxmox VE, Virtual Machine, qm importdisk, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: MikroTik RouterOS CHR on Proxmox - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Download CHR raw disk images, import via qm importdisk, and boot MikroTik RouterOS on Proxmox VE."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/infra/vm/labs/proxmox/lab-01-mikrotik-on-proxmox"
---

# Lab 01: MikroTik RouterOS CHR on Proxmox

## 1. Prerequisites and Image Preparation

### Step 1: Prerequisites

- Ensure [Proxmox VE](https://www.proxmox.com/en/) is installed and running on your hypervisor with `root` shell access.

### Step 2: Download & Extract the CHR Image

- Copy the latest Raw disk image URL from [MikroTik CHR Downloads](https://mikrotik.com/download/chr).

#### Step 2.1: Import the Disk Image into Proxmox

```bash
root@pve01:~# cd /dev/pve
root@pve01:/dev/pve# wget https://download.mikrotik.com/routeros/7.22.1/chr-7.22.1.img.zip
root@pve01:/dev/pve# gunzip -c chr-7.22.1.img.zip > chr-7.22.1.img
root@pve01:/dev/pve# qm importdisk <vmid> <image_name> <storage>
```

::: info Note
In Proxmox VE, create the empty VM shell **without a disk image** before running `qm importdisk`.
:::

## 2. Configure the VM in Proxmox

### Step 2.1: Attach the Imported Disk

```text
VM > Hardware > Hard Disk (Unused Disk) > Edit / Attach to VM (local-vmid-disk-id)
```

### Step 2.2: Set Boot Order

```text
VM > Options > Boot Order > Order 1 > local-vmid-disk-id
```

::: tip Configuration Tip
Verify the imported disk sits at position #1 and uncheck unused CD-ROM or network boot entries.
:::

## 3. Verification

- **Check 1:** Does the MikroTik CHR VM boot cleanly?
- **Check 2:** Is the RouterOS CHR instance reachable via Winbox?
