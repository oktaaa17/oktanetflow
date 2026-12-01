---
outline: deep
head:
  - - meta
    - name: description
      content: "Quick guide to installing OpenVPN Client and mounting CIFS/Samba network shares on Ubuntu 24.04."
  - - meta
    - name: keywords
      content: "OpenVPN, Ubuntu 24.04, CIFS Utils, Samba Share, fstab Mount, Networking Lab, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Quick Setup OpenVPN & CIFS Mount - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Install the OpenVPN client, protect CIFS credentials, and auto-mount SMB shares via fstab on Ubuntu."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/infra/software/labs/open-vpn/lab-01-quick-setup-open-vpn"
---

# Lab 01: Quick Setup OpenVPN

## 1. Prerequisites and Installation

### Step 1: Prerequisites

- Ensure an accessible [Samba/CIFS (Windows Share)](https://aws.amazon.com/compare/the-difference-between-nfs-smb/) endpoint is available alongside an Ubuntu 24.04 host.

### Step 2: Package Installation

- Review the official [OpenVPN Linux Client Docs](https://openvpn.net/community-docs/openvpn-client-for-linux.html), then install the required packages:

```bash
# On Ubuntu 24.04
sudo apt update
sudo apt install openvpn -y
sudo apt install cifs-utils -y # CIFS/SMB mount support
sudo mkdir -p /media/nfs_backup
```

#### Step 2.1: Configure Credentials & `/etc/fstab`

Store Samba credentials in a root-only file (`chmod 600`):

```bash
sudo nano /etc/v-credentials
```

Add your share credentials:

```text
username=<your-username>
password=<your-password>
```

Restrict permissions and append the mount rule to `/etc/fstab`:

```bash
sudo chmod 600 /etc/v-credentials
sudo nano /etc/fstab
```

Add the following entry to `/etc/fstab`:

```text
//<cifs-ip>/privshare  /media/nfs_backup  cifs  credentials=/etc/v-credentials,iocharset=utf8,uid=1000,gid=1000,file_mode=0777,dir_mode=0777,_netdev  0  0
```

#### Step 2.2: Mount the Share & Copy the OpenVPN Profile

```bash
sudo mount -a
sudo cp "/media/nfs_backup/<your-folder>/<subfolder>/file.ovpn" /etc/openvpn/client/
```

Provide VPN authentication credentials when launching the client profile if required.

## 2. Verification

- **Check 1:** Is the CIFS share mounted at `/media/nfs_backup` and the `.ovpn` profile copied into `/etc/openvpn/client/`?
- **Check 2:** Does the OpenVPN client connect cleanly?
