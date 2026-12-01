---
outline: deep
head:
  - - meta
    - name: description
      content: "Complete guide to creating a Bootable USB OS Installer with Rufus, configuring BIOS boot priority, and partitioning storage for Windows setup."
  - - meta
    - name: keywords
      content: "Rufus, Bootable USB, OS Installer, Windows Setup, BIOS Boot Order, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Tools Guide: Bootable USB OS Installer - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "How to flash an OS ISO image onto a USB drive using Rufus and install the operating system on a target machine."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/tools/rufus.png"
  - - meta
    - name: "twitter:card"
      content: "summary_large_image"
  - - meta
    - name: "twitter:title"
      content: "Tools Guide: Bootable USB OS Installer - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/tools/bootable-usb"
---

# Tools Guide: Bootable USB OS Installer

## 1. Prerequisites and Preparation

### Step 1: Prerequisites

- Ensure [Rufus](https://rufus.ie/en/) is installed on your workstation.
- Prepare a USB flash drive with sufficient capacity (16 GB+ recommended).

### Step 2: Prepare the ISO Image

- Download the operating system image ([Windows 11 ISO](https://www.nesabamedia.com/download-windows-11-iso/) or official Microsoft media) and verify the file ends with `.iso`.

#### Step 2.1: Flash the Bootable USB with Rufus

Verify the target USB drive, partition scheme (GPT for UEFI or MBR for Legacy BIOS), and file system match the layout shown below before flashing:

![Rufus Configuration](/tools/rufus.png)

## 2. Target Device Configuration

### Step 2.1: Hardware Check

- Connect the bootable USB drive to the target machine.
- Ensure the target device has an initialized SSD or HDD available for OS partitioning.

### Step 2.2: Configure BIOS Boot Order

```text
Press F2 (or Del/F10 depending on vendor) during power-on to enter "BIOS Setup".
Navigate to Boot > Drive Priority and place the bootable USB installer first.
```

::: info Note
Many modern motherboards also support a one-time Boot Menu key (`F12`, `F11`, or `Esc`) without permanently altering BIOS drive order.
:::

### Step 2.3: Disk Partitioning

![Disk Partition Selection](/tools/partition.png)

::: info Note
Select the primary target partition for the operating system, click **Apply** if prompted, and proceed to the next step.
:::

### Step 2.4: Windows Installation Flow

::: info Note
Follow the on-screen installer prompts until file copying completes.
Once the installer finishes the initial phase and reboots, unplug the bootable USB drive so the system boots from internal storage.
:::

## 3. Verification

- **Check 1:** Does Windows boot normally from the internal SSD/HDD?
- **Check 2:** Did installation finish cleanly with zero driver or disk errors?
