---
outline: deep
---

# Lab 02: Ansible Baseline Playbook <Badge type="tip" text="soon" />

<WipBanner field="sys" topic="Ansible Baseline Playbook" />

## 1. Playbook Template (`baseline.yml`)

```yaml
- name: Baseline Linux server setup
  hosts: linux_nodes
  become: true
  tasks:
    - name: Ensure base packages installed
      ansible.builtin.package:
        name: ["curl", "git", "htop"]
        state: present
```

## 2. Dry-Run & Apply

```bash
ansible-playbook -i inventory.ini baseline.yml --check --diff
ansible-playbook -i inventory.ini baseline.yml
```

## 3. Verification

- **Check 1:** Re-running playbook reports `changed=0` (idempotent)
