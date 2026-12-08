---
outline: deep
---

# Lab 02: SSH Ed25519 Key & Hardening <Badge type="tip" text="soon" />

<WipBanner field="sys" topic="SSH Ed25519 Key & Hardening" />

## 1. Prerequisites & Scope

- **Target OS:** Linux Server (`sshd`)
- **Focus:** Ed25519 key authentication & disabling password-based root login

## 2. Configuration Template

```bash
ssh-keygen -t ed25519 -C "<>"
# /etc/ssh/sshd_config.d/99-hardening.conf
PermitRootLogin no
PasswordAuthentication no
```

## 3. Verification

- **Check 1:** `sudo sshd -t`
- **Check 2:** Verify key-based SSH access in a separate terminal before disconnecting
