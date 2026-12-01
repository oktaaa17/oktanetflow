---
outline: deep
head:
  - - meta
    - name: description
      content: "Guide to configuring static IPv4 networking, default gateway, and DNS on AlmaLinux using nmtui and nmcli."
  - - meta
    - name: keywords
      content: "AlmaLinux, Network Setup, nmtui, nmcli, Static IP, Proxmox, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 03: AlmaLinux Network Setup - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Configure static IP addressing and DNS servers cleanly on AlmaLinux via NetworkManager TUI (nmtui)."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/infra/vm/labs/proxmox/lab-03-almalinux-network-setup"
---

# Lab 03: AlmaLinux Network Setup

## 1. Configure Networking via `nmtui`

1. Open a terminal -> run `nmtui`.
2. Navigate to **Edit a connection › `<interface>` › Edit...**
3. Assign static IPv4 settings:
   ```text
   IP Address  : 192.168.x.x/24
   Gateway     : 192.168.x.1
   DNS Server  : 8.8.8.8
   ```
4. Enable both connection flags before saving:

- [x] Automatically connect
- [x] Available to all users

5. Select **OK** -> **Back** -> **Quit**.

## 2. Verification & Connection Reload

```bash
nmcli connection reload
nmcli connection up <connection-name>
```
