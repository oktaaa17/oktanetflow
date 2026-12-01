---
outline: deep
head:
  - - meta
    - name: description
      content: "Step-by-step guide to configuring iDRAC networking and installing Proxmox VE via Virtual Media on Dell PowerEdge R620/R630 servers."
  - - meta
    - name: keywords
      content: "Dell R620, Dell R630, iDRAC, Proxmox VE, Bare-Metal Server, Virtual Media, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Quick Setup Network & Proxmox (Dell R620/R630) - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Configure Dell iDRAC out-of-band IP settings and deploy Proxmox VE using Virtual Media."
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
      content: "Lab 01: Quick Setup Network & Proxmox (Dell R620/R630) - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/infra/server/labs/dell-r620-r630/lab-01-quick-setup-network-and-proxmox"
---

# Lab 01: Quick Setup Network & Proxmox

## 1. iDRAC Network Setup

1. Boot the server -> press **F2** during POST -> enter System Setup.
2. Navigate to **iDRAC Settings › Network › IPv4 Settings**.
3. Assign a static management IP:
   ```text
   IP Address  : 192.168.x.x
   Subnet Mask : 255.255.255.0
   Gateway     : 192.168.x.1
   ```
4. Apply -> reboot -> open the web UI at `https://<idrac-ip>`.

> Default credentials: `root / calvin` — change immediately after first login.

---

## 2. Proxmox Install via iDRAC Virtual Media

1. Open **Virtual Console › Virtual Media › Connect Virtual Media**.
2. Mount the Proxmox `.iso` via **Map CD/DVD**.
3. Set **Next Boot › Virtual CD/DVD/ISO** (one-shot only, not permanent).
4. Reboot -> press **F11** -> select **Virtual Optical Drive**.
5. Complete the installer -> assign management IP, gateway, and DNS -> reboot.

> Use one-shot boot to avoid booting back into the ISO installer after deployment finishes.

---

## 3. Ubuntu Cloud VM Setup on Proxmox

Continue to [Ubuntu Cloud VM Setup](/en/infra/vm/labs/proxmox/lab-02-ubuntu-cloud-on-proxmox).

---

## 4. Verification

- [ ] iDRAC web console reachable at `https://<idrac-ip>`
- [ ] Proxmox web UI reachable at `https://<proxmox-ip>:8006`
- [ ] Test VM boots without errors
- [ ] SSH access to the Ubuntu guest works
