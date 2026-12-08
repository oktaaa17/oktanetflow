---
outline: deep
---

# Lab 01: Ansible Inventory & Ad-Hoc Ping <Badge type="tip" text="soon" />

<WipBanner field="sys" topic="Ansible Inventory & Ad-Hoc Ping" />

## 1. Prerequisites & Inventory Template

```ini
[linux_nodes]
node01 ansible_host=<> ansible_user=<>
```

## 2. Ad-Hoc Verification

```bash
ansible all -i inventory.ini -m ansible.builtin.ping
```

## 3. Verification

- **Check 1:** Returns `"ping": "pong"` with `SUCCESS`
