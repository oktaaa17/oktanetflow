---
outline: deep
head:
  - - meta
    - name: description
      content: "Complete guide to initializing and configuring SSD/SATA virtual disks on Dell PowerEdge R620/R630 servers using the PERC RAID utility."
  - - meta
    - name: keywords
      content: "Dell R620, Dell R630, SSD, SATA, Storage, RAID, PERC H730, Proxmox, Linux, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 03: Initialize Storage SSD/SATA - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Create and initialize SSD/SATA virtual disks via the Dell PERC controller utility."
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
      content: "Lab 03: Initialize Storage SSD/SATA - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/infra/server/labs/dell-r620-r630/lab-03-initialize-storage-ssd-sata"
---

# Lab 03: Initialize Storage SSD/SATA

## 1. Prerequisites

- Dell PowerEdge R620 or R630 server
- Physical console or iDRAC remote access
- SSD and/or SATA drives seated in server drive bays
- Proxmox VE or Debian deployment plan (see Lab 01 and Lab 02)

## 2. Configure Virtual Disks

### Step 2.1: Enter System Setup

```text
CTRL + ALT + DEL
Press F2
System Setup
```

### Step 2.2: Access the RAID Configuration Utility

```text
Devices Settings
Dell PERC <PERC H730 Mini> Configuration Utility
Navigate to the "Main Menu" tab
```

### Step 2.3: Create Virtual Disks

```text
Configuration Management > Create Virtual Disks
Select RAID level (e.g., RAID 0/1/10 as required)
Select "Physical Disks"
```

### Step 2.4: Choose Physical Disks

```text
Choose Physical Disks > Check target drives and select Apply Changes
```

### Step 2.5: Format / Initialize Hardware

```text
Create Virtual Disks > Confirmation > Format Hardware
```

## 3. Verification

- **Check 1:** Open `Main Menu > Virtual Disk Management`.
- **Check 2:** Verify virtual disks report **Ready** or **Optimal**.
- **Check 3:** Save changes and exit System Setup.
