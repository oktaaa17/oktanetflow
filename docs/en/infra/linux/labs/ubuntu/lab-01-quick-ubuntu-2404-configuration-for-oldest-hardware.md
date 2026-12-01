---
outline: deep
head:
  - - meta
    - name: description
      content: "Quick tuning guide for running Ubuntu 24.04 reliably on older hardware by capping intel_idle.max_cstate and disabling Wayland in GDM3."
  - - meta
    - name: keywords
      content: "Ubuntu 24.04, Legacy Hardware, GRUB, intel_idle.max_cstate, GDM3, Wayland, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Quick Ubuntu 24.04 Configuration for Oldest Hardware - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Prevent CPU sleep freezes and display glitches on legacy systems running Ubuntu 24.04."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/infra/linux/labs/ubuntu/lab-01-quick-ubuntu-2404-configuration-for-oldest-hardware"
---

# Lab 01: Quick Ubuntu 24.04 Configuration for Oldest Hardware

## 1. Quick Setup for Ubuntu 24.04

### Step 1.1: Cap Kernel C-State via GRUB & Disable Wayland for GDM3

Open a terminal and apply the following stability adjustments:

```bash
sudo nano /etc/default/grub
# Update GRUB_CMDLINE_LINUX_DEFAULT to:
GRUB_CMDLINE_LINUX_DEFAULT="quiet splash intel_idle.max_cstate=1"

sudo update-grub
sudo reboot
```

If the desktop session exhibits rendering glitches under Wayland, switch GDM3 back to Xorg:

```bash
sudo nano /etc/gdm3/custom.conf
# Uncomment or set:
WaylandEnable=false

sudo systemctl restart gdm3
```
