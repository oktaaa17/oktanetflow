---
outline: deep
head:
  - - meta
    - name: description
      content: "Dynamic Proxmox VE VM and QEMU Guest Agent (QGA) parallel inspector script (pve-qpa-inspector.sh) supporting Linux and Windows guests."
  - - meta
    - name: keywords
      content: "Proxmox, Proxmox VE, QEMU Guest Agent, QGA, VM Inspector, Bash TUI, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 05: Quick Proxmox QPA Inspector - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Inspect Proxmox VE QEMU VMs, guest OS details, networking, and QEMU Guest Agent telemetry in parallel."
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
      content: "Lab 05: Quick Proxmox QPA Inspector - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/infra/linux/labs/bash/proxmox-bash/lab-05-quick-proxmox-qpa-inspector"
---

# Lab 05: Quick Proxmox QPA Inspector

## 1. Run the Proxmox QPA Inspector

```bash
bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/pve-qpa-inspector.sh | tr -d '\r')
```

::: info Usage Note
Run as `root` on a Proxmox VE host with Bash 4.0+, `qm`, and `python3` installed. This tool inspects QEMU VMs and QEMU Guest Agent (QGA) status across Linux and Windows guests in parallel, collecting hypervisor specs, OS/runtime telemetry, network interfaces, routing/DNS, and mounted filesystem utilization via interactive TUI or CLI flags (`--all`, `--running`, `--json`, `--export`).
:::
