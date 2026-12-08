---
outline: deep
---

# Lab 02: SSH Ed25519 Key & Hardening <Badge type="tip" text="soon" />

<WipBanner field="sys" topic="SSH Ed25519 Key & Hardening" />

## 1. Prerequisites & Scope

- **Target OS:** Linux Server (`sshd`)
- **Focus:** Passwordless Ed25519 key auth & disabling root password login

## 2. Configuration Template

```bash
ssh-keygen -t ed25519 -C "<>"
# /etc/ssh/sshd_config.d/99-hardening.conf
PermitRootLogin no
PasswordAuthentication no
```

## 3. Verification

- **Check 1:** `sudo sshd -t`
- **Check 2:** Test key-based SSH login in a second terminal before closing session
