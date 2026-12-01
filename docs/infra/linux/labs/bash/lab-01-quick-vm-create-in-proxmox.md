---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan otomasi pembuatan templat VM Cloud-Init dan kloning VM cepat di Proxmox VE menggunakan skrip Bash."
  - - meta
    - name: keywords
      content: "Proxmox VE, Bash Scripting, VM Template, Cloud-Init, qm create, qm clone, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Pembuatan Cepat VM di Proxmox - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Otomatisasi pembuatan templat VM Ubuntu Cloud-Init dan injeksi IP otomatis via Bash di Proxmox VE."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/linux/labs/bash/lab-01-quick-vm-create-in-proxmox"
---

# Lab 01: Pembuatan Cepat VM di Proxmox

## 1. Otomasi Templat & Kloning VM Proxmox

### Langkah 1.1: Skrip Pembuatan Templat VM Otomatis

Buka terminal pada host Proxmox VE dan buat skrip `vm_template_id.sh`:

```bash
touch vm_template_id.sh
chmod +x vm_template_id.sh
```

```bash
#!/bin/bash

# Create OS Template
create_os() {
    local vm_id=$1
    local image=$2

    # Ubuntu example (VMID ${vm_id})
    qm create ${vm_id} --name ubuntu-2204-template --memory 2048 --cores 2 --net0 virtio,bridge=vmbr0

    # Import disk
    qm importdisk ${vm_id} ${image} local-lvm

    # Attach disk
    qm set ${vm_id} --scsihw virtio-scsi-pci --scsi0 local-lvm:vm-${vm_id}-disk-0

    # Add cloud-init drive
    qm set ${vm_id} --ide2 local-lvm:cloudinit

    # Boot from disk
    qm set ${vm_id} --boot c --bootdisk scsi0

    # Serial console (required for cloud-init)
    qm set ${vm_id} --serial0 socket --vga serial0

    # Convert to template
    qm template ${vm_id}
}

# Prompt user for inputs
echo "Enter VM ID:"
read vm_id
echo "Enter Image path (e.g., /var/lib/vz/template/iso/ubuntu.img):"
read image

main() {
    local id=$1
    local img=$2

    create_os "$id" "$img"
}

# Execute main function with inputs
main "$vm_id" "$image"
```

### Langkah 1.2: Skrip Kloning & Injeksi Konfigurasi Cloud-Init

Buat skrip kedua bernama `inject_template.sh` untuk mengkloning templat sekaligus menetapkan akun pengguna dan alamat IP:

```bash
touch inject_template.sh
chmod +x inject_template.sh
```

```bash
#!/bin/bash

# Clone VM from template and inject Cloud-Init settings
create_os() {
    local vm_template_id=$1
    local vm_id=$2
    local vm_name=$3
    local ip_address=$4
    local ip_gw=$5

    qm clone ${vm_template_id} ${vm_id} --name ${vm_name} --full
    qm set ${vm_id} --ciuser root --cipassword kangenmantan
    qm set ${vm_id} --ipconfig0 ip=${ip_address},gw=${ip_gw}
}

echo "Enter VM-TEMPLATE ID:"
read vm_template_id
echo "Enter VM-ID:"
read vm_id
echo "Enter VM NAME:"
read vm_name
echo "Enter IP ADDRESS (CIDR, e.g. 192.168.1.50/24):"
read ip_address
echo "Enter IP GW:"
read ip_gw

create_os "$vm_template_id" "$vm_id" "$vm_name" "$ip_address" "$ip_gw"
```

::: warning Catatan Keamanan
Segera ganti kata sandi contoh di dalam skrip (`--cipassword`) atau gunakan autentikasi kunci SSH Cloud-Init (`--sshkeys`) sebelum dipakai di lingkungan produksi.
:::

- **Unduhan Paket Skrip:**
  <ButtonVue variant="secondary" as="a" class="no-underline!" href="/infra/linux/labs/bash/vm-init.zip" download>
  vm-init.zip
  </ButtonVue>
