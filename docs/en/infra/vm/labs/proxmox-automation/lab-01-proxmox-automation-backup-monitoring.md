---
outline: deep
head:
  - - meta
    - name: description
      content: "Guide to creating least-privilege Proxmox VE BackupAudit roles and API tokens for automated backup list monitoring."
  - - meta
    - name: keywords
      content: "Proxmox VE, Backup Monitoring, API Token, BackupAudit Role, Proxmox Automation, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Proxmox Automation Backup Monitoring - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Configure dedicated roles, API tokens, and permissions in Proxmox VE to monitor VM backups automatically."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/infra/vm/labs/proxmox-automation/lab-01-proxmox-automation-backup-monitoring"
---

# Lab 01: Proxmox Automation Backup Monitoring

## 1. Prerequisites and Role Configuration

### Step 1: Prerequisites

- Ensure [Proxmox VE](https://www.proxmox.com/en/) is installed and running on your host.
- Ensure at least one virtual machine has backup archives stored on the target datastore.

### Step 2: Configure Roles, API Tokens & Permissions

- Open the Proxmox VE web interface.

#### Step 2.1: Datacenter > Permissions > Roles

Create a `BackupAudit` role containing the required privileges:

```text
Role Name  : BackupAudit
Privileges : datastore.allocate, datastore.audit, sys.audit, vms.audit, vm.backup
```

::: warning Proxmox VE 6.4-13 Note
On Proxmox VE 6.4-13, strictly read-only backup auditing may not suffice for listing all backup artifacts via API. Include `Datastore.Allocate` in the `BackupAudit` role if required by your monitoring script.
:::

#### Step 2.2: Datacenter > Permissions > API Tokens

```text
User                 : root@pam
Token ID             : BackupAudit
Privilege Separation : True (checked)
```

#### Step 2.3: Datacenter > Permissions

Assign the API token permissions across each required path:

```text
Path: /nodes/{node}       | User/Token: root@pam!BackupAudit | Role: BackupAudit | Propagate: False
Path: /storage/{storage} | User/Token: root@pam!BackupAudit | Role: BackupAudit | Propagate: True
Path: /vms               | User/Token: root@pam!BackupAudit | Role: BackupAudit | Propagate: True
```

::: info Note
Confirm all privileges in Step 2.1 are assigned to `BackupAudit` before binding the role to your API token.
:::

## 2. Verification & Downloads

- **Check 1:** Do backup monitoring API calls authenticate and return backup entries?
- **Check 2:** Are the Role, API Token, and ACL paths scoped properly?
- **Script Downloads:**

  - <ButtonVue variant="secondary" as="a" class="no-underline!" href="/infra/vm/labs/proxmox-automation/backup-list-cron-demo.sh" download>
    backup-list-cron-demo.sh (Cron Backup List Check)
    </ButtonVue>

  - <ButtonVue variant="secondary" as="a" class="no-underline!" href="/infra/vm/labs/proxmox-automation/backup-test-connection.sh" download>
    backup-test-connection.sh (Test Backup API Connection)
    </ButtonVue>

- **Documentation:** [Proxmox VE API Viewer](https://pve.proxmox.com/pve-docs/api-viewer/#/access)
