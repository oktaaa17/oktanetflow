---
outline: deep
head:
  - - meta
    - name: description
      content: "Practical guide to generating Ed25519 SSH key pairs, setting authorized_keys permissions, and hardening OpenSSH on Linux."
  - - meta
    - name: keywords
      content: "SSH, Ed25519, authorized_keys, Linux, OpenSSH, Server Hardening, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "SSH Setup on Linux - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Generate Ed25519 SSH keys, configure strict directory permissions, and harden sshd_config."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/infra/linux/labs/ssh/index"
---

# SSH Setup

## 1. Key Generation & Installation

### Step 1.1: Create an Ed25519 Key Pair & Register `authorized_keys`

```bash
ssh-keygen -t ed25519 -C "your_email@example.com"
cat ~/.ssh/id_ed25519.pub

# Ensure the ~/.ssh folder exists
mkdir -p ~/.ssh

# Open authorized_keys and paste your public key (.pub)
nano ~/.ssh/authorized_keys

# Enforce strict permissions required by OpenSSH
chmod 700 ~/.ssh
chmod 600 ~/.ssh/authorized_keys

sudo systemctl restart ssh
```

::: info Hardening Note (`sshd_config`)
Inspect `/etc/ssh/sshd_config.d/*.conf` or edit `/etc/ssh/sshd_config` directly:

```bash
sudo nano /etc/ssh/sshd_config
```

After verifying key-based login succeeds, set `PasswordAuthentication no` to disable password-based SSH logins.
:::
