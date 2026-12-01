---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan konfigurasi Role BackupAudit dan API Token Proxmox VE untuk pemantauan status backup VM secara otomatis."
  - - meta
    - name: keywords
      content: "Proxmox VE, Backup Monitoring, API Token, BackupAudit Role, Otomasi Proxmox, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Pemantauan Backup Otomatis Proxmox - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Siapkan Role hak akses minimal dan API Token di Proxmox VE untuk pemantauan daftar backup otomatis."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/vm/labs/proxmox-automation/lab-01-proxmox-automation-backup-monitoring"
---

# Lab 01: Pemantauan Backup Otomatis Proxmox

## 1. Prasyarat dan Persiapan

### Langkah 1: Prasyarat

- Pastikan server sudah menjalankan [Proxmox VE](https://www.proxmox.com/en/).
- Pastikan sudah tersedia VM dengan data *backup* di penyimpanan target.

### Langkah 2: Konfigurasi Role, API Token & Hak Akses

- Buka antarmuka web Proxmox VE.

#### Langkah 2.1: Datacenter > Permissions > Roles

Buat role baru bernama `BackupAudit` dengan daftar hak akses berikut:

```text
Role Name  : BackupAudit
Privileges : datastore.allocate, datastore.audit, sys.audit, vms.audit, vm.backup
```

::: warning Catatan Versi Proxmox VE 6.4-13
Pada Proxmox VE 6.4-13, pembacaan daftar isi datastore hanya bersifat *read-only* tidak selalu cukup untuk beberapa endpoint pemantauan backup. Tambahkan hak `Datastore.Allocate` pada role `BackupAudit` apabila dibutuhkan oleh skrip Anda.
:::

#### Langkah 2.2: Datacenter > Permissions > API Tokens

```text
User                 : root@pam
Token ID             : BackupAudit
Privilege Separation : True (dicentang)
```

#### Langkah 2.3: Datacenter > Permissions

Tetapkan hak akses API Token pada jalur (*path*) berikut:

```text
Path: /nodes/{node}       | User/Token: root@pam!BackupAudit | Role: BackupAudit | Propagate: False
Path: /storage/{storage} | User/Token: root@pam!BackupAudit | Role: BackupAudit | Propagate: True
Path: /vms               | User/Token: root@pam!BackupAudit | Role: BackupAudit | Propagate: True
```

::: info Catatan
Pastikan seluruh hak akses pada langkah 2.1 sudah terpilih sebelum Anda menetapkan izin ke API Token.
:::

## 2. Verifikasi & Unduhan

- **Pemeriksaan 1:** Apakah koneksi API pemantauan *backup* berhasil terhubung?
- **Pemeriksaan 2:** Apakah Role, API Token, dan cakupan *Permissions* sudah tepat?
- **Unduhan Skrip Contoh:**

  - <ButtonVue variant="secondary" as="a" class="no-underline!" href="/infra/vm/labs/proxmox-automation/backup-list-cron-demo.sh" download>
    backup-list-cron-demo.sh (Pemeriksaan Daftar Backup Cron)
    </ButtonVue>

  - <ButtonVue variant="secondary" as="a" class="no-underline!" href="/infra/vm/labs/proxmox-automation/backup-test-connection.sh" download>
    backup-test-connection.sh (Uji Koneksi API Backup)
    </ButtonVue>

- **Referensi Resmi:** [Dokumentasi API Proxmox VE](https://pve.proxmox.com/pve-docs/api-viewer/#/access)
