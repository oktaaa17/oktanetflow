---
outline: deep
head:
  - - meta
    - name: description
      content: "Pull the latest backup archives from a Proxmox VE host rapidly using pve-pull-backup.sh for recovery or node migration."
  - - meta
    - name: keywords
      content: "Proxmox VE, Pull Backup, Bash Scripting, pve-pull-backup, VM Migration, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 02: Quick Proxmox Pull Backup - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Retrieve latest Proxmox backup archives quickly for disaster recovery or server migration."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/infra/linux/labs/bash/proxmox-bash/lab-02-quick-proxmox-pull-backup"
---

# Lab 02: Quick Proxmox Pull Backup

## 1. Run the Proxmox Pull Backup Script

```bash
bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/pve-pull-backup.sh | tr -d '\r')
```

::: info Usage Note
Run inside a Proxmox Linux environment with Bash installed. This script fetches the latest backup archives from your Proxmox host to streamline restoration and server migration workflows.
:::
