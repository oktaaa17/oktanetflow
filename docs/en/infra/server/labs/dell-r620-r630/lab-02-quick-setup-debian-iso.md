---
outline: deep
head:
  - - meta
    - name: description
      content: "Quick guide to installing Debian via iDRAC Virtual Media and configuring APT sources and OpenSSH on Dell PowerEdge R620/R630 servers."
  - - meta
    - name: keywords
      content: "Dell R620, Dell R630, Debian ISO, iDRAC Virtual Media, APT Sources List, OpenSSH, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 02: Quick Setup Debian ISO (Dell R620/R630) - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Deploy Debian over iDRAC Virtual Media and configure repositories and SSH server access."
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
      content: "Lab 02: Quick Setup Debian ISO (Dell R620/R630) - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/infra/server/labs/dell-r620-r630/lab-02-quick-setup-debian-iso"
---

# Lab 02: Quick Setup Debian ISO via iDRAC

## 1. iDRAC Network Setup

1. Boot the server -> press **F2** during POST -> enter System Setup.
2. Navigate to **iDRAC Settings › Network › IPv4 Settings**.
3. Assign a static IP:
   ```text
   IP Address  : 192.168.x.x
   Subnet Mask : 255.255.255.0
   Gateway     : 192.168.x.1
   ```
4. Apply -> reboot -> open the web UI at `https://<idrac-ip>`.

> Default credentials: `root / calvin` — change after first login.

---

## 2. Debian Install via iDRAC Virtual Media

1. Open **Virtual Console › Virtual Media › Connect Virtual Media**.
2. Mount the Debian `.iso` via **Map CD/DVD**.
3. Set **Next Boot › Virtual CD/DVD/ISO** (one-shot, not permanent).
4. Reboot -> press **F11** -> select **Virtual Optical Drive**.
5. Complete the installer -> assign management IP, gateway, and DNS -> reboot.

> Use one-shot boot to prevent looping back into the ISO installer after completion.

## 3. Configure Debian APT Sources List

Set `/etc/apt/sources.list` for your Debian release and install OpenSSH Server:

```bash
# Debian 12 (Bookworm)
echo "deb http://deb.debian.org/debian bookworm main" > /etc/apt/sources.list

# Or Debian 13 (Trixie)
echo "deb http://deb.debian.org/debian trixie main" > /etc/apt/sources.list

apt update
apt install openssh-server -y
```

## 4. Verification

- [ ] iDRAC reachable at `https://<idrac-ip>`
- [ ] Debian SSH daemon listening and reachable on port `22`
- [ ] `apt update` completes without repository errors
