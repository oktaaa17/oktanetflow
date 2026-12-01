---
outline: deep
head:
  - - meta
    - name: description
      content: "Practical guide to changing and resetting the root password on Ubuntu/Debian via GRUB init=/bin/bash mode."
  - - meta
    - name: keywords
      content: "Ubuntu, Root Password, Linux, Sudo, Password Reset, GRUB, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 02: Change Root Password - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Safely reset and verify the root user password on Ubuntu and Debian systems."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/infra/linux/labs/ubuntu/lab-02-change-root-password"
---

# Lab 02: Change Root Password

## 1. Prerequisites

- A `.deb`-based Linux distribution (e.g., Ubuntu or Debian) with console boot access.

## 2. Configuration

### 2.1 Open GRUB Boot Parameters

```text
CTRL + ALT + DEL

GRUB Boot Menu > Select "Advanced options for Ubuntu"
Press e
```

### 2.2 Modify Kernel Boot Line

Append `init=/bin/bash` to the `/vmlinuz...` line:

```bash
/vmlinuz... root=/dev/sda2 ro quiet init=/bin/bash
```

### 2.3 Remount Root Filesystem Read-Write & Set Password

```bash
mount -o remount,rw /
passwd root

sync
# Press CTRL + ALT + DEL or reboot
```

## 3. Verification and Testing

### 3.1 Verify the New Password

Switch to `root` to confirm the updated password works:

```bash
su -
```

Enter the new password; upon success the shell prompt changes to `root@hostname`.

### 3.2 Check Root Account Password Status

```bash
sudo passwd -S root
```

Sample output showing root password state:

```text
root P 01/01/2026 0 99999 7 -1
```

Status legend:
- `P` = Password active
- `L` = Password locked
- `NP` = No password set
