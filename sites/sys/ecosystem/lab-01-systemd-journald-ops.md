---
outline: deep
---

# Lab 01: Systemd & Journald Operations <Badge type="tip" text="soon" />

<WipBanner field="sys" topic="Systemd & Journald Operations" />

## 1. Prerequisites & Scope

- **Target OS:** `RHEL / AlmaLinux / Ubuntu / Debian`
- **Focus:** `systemctl` unit control & `journalctl` log filtering

## 2. Command Template

```bash
sudo systemctl status <> --no-pager
sudo journalctl -u <> -n 50 --no-pager
```

## 3. Verification

- **Check 1:** Unit state shows `active (running)`
- **Check 2:** No unhandled error traces in `journalctl`
