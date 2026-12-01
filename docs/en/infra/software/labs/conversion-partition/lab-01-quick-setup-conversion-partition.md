---
outline: deep
head:
  - - meta
    - name: description
      content: "Quick guide to converting a disk partition table from MBR to GPT using diskpart during Windows setup."
  - - meta
    - name: keywords
      content: "Diskpart, Convert GPT, MBR to GPT, Windows Setup, Disk Partition, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Quick Setup Conversion Partition (GPT) - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Convert target storage disks to GPT cleanly via diskpart during Windows installation."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/infra/software/labs/conversion-partition/lab-01-quick-setup-conversion-partition"
---

# Lab 01: Quick Setup Conversion Partition

## 1. Quick Setup

### Step 1.1: Convert Disk to GPT via `diskpart`

::: warning Data Erasure Notice
This procedure wipes all partitions and data on **Disk 0**. Verify your target disk index carefully or back up existing data before running `clean`.
:::

Open Command Prompt from the Windows installation screen (`Shift + F10`) and execute:

```bash
diskpart

# List connected drives to verify the target disk index
list disk

select disk 0

# Wipe existing partition table
clean

# Convert partition style to GPT (UEFI)
convert gpt

exit
```

Return to the Windows installation screen and click **Refresh**. Select **Unallocated Space** on Disk 0 and click **Next** so Windows provisions the required EFI and system partitions automatically.
