---
outline: deep
---

# Lab 01: Proxmox ZFS Mirror Pool <Badge type="tip" text="soon" />

<WipBanner field="host" topic="Proxmox ZFS Mirror Pool" />

## 1. Prerequisites & Disk Mapping

- **Host:** `Proxmox VE` (`2+` dedicated SSD/NVMe disks by `/dev/disk/by-id/`)

## 2. Pool Template

```bash
ls -l /dev/disk/by-id/
zpool create -f -o ashift=12 <> mirror <> <>
```

## 3. Verification

- **Check 1:** `zpool status <>` shows `ONLINE`
- **Check 2:** `zpool scrub <>` completes with `0` errors
