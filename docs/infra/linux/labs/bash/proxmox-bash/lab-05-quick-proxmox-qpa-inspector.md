---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan inspeksi dinamis VM dan QEMU Guest Agent (QGA) pada Proxmox VE untuk guest Linux dan Windows menggunakan pve-qpa-inspector.sh."
  - - meta
    - name: keywords
      content: "Proxmox, Proxmox VE, QEMU Guest Agent, QGA, VM Inspector, Bash TUI, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 05: Inspektor QPA Proxmox - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Panduan inspeksi dinamis VM dan QEMU Guest Agent (QGA) pada Proxmox VE untuk guest Linux dan Windows secara paralel."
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
      content: "Lab 05: Inspektor QPA Proxmox - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/lab-05-quick-proxmox-qpa-inspector"
---

# Lab 05: Inspektor QPA Proxmox

## 1. Jalankan Inspektor VM & QGA Proxmox

```bash
bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/pve-qpa-inspector.sh | tr -d '\r')
```

::: info Catatan Penggunaan
Jalankan sebagai `root` pada lingkungan Proxmox VE dengan Bash 4.0+, `qm`, dan `python3` terpasang. Skrip ini menginspeksi seluruh VM QEMU dan status *QEMU Guest Agent* (QGA) pada guest Linux maupun Windows secara paralel, mengumpulkan konfigurasi hypervisor, detail OS/runtime, antarmuka jaringan, routing/DNS, serta pemakaian *filesystem* melalui TUI interaktif maupun flag CLI (`--all`, `--running`, `--json`, `--export`).
:::
