#!/usr/bin/env bash
# ==============================================================================
# Script Name   : pve-vm-creator-tui.sh
# Version       : 2.0.0
# Purpose       : Production-Grade Proxmox VE VM & Cloud-Init Creator (TUI/CLI)
#                 Supports .deb (Ubuntu/Debian) & RHEL (Alma/Rocky/CentOS) Cloud
#                 Images, Cloud-Init Desktop VMs, ISO Desktop VMs, Local Image
#                 Caching, Vendor Snippets, & Provisioning Performance Telemetry
# Author        : Dimas Oktavian Ramadhan (Oktanetflow)
# Copyright     : Copyright © 2026 Oktanetflow
# Website       : https://oktanetflow.vercel.app/
# Execution     : bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/pve-vm-creator-tui.sh | tr -d '\r')
# ==============================================================================

set -uo pipefail

# Keep numeric formatting and sorting deterministic while preserving UTF-8 symbols (©)
export LC_NUMERIC=C
export LC_COLLATE=C

if (( BASH_VERSINFO[0] < 4 )); then
    echo "[ERROR] Bash 4.0+ is required (detected: ${BASH_VERSION})." >&2
    exit 1
fi

# ==============================================================================
# CONSTANTS & BRANDING
# ==============================================================================
readonly SCRIPT_NAME="pve-vm-creator-tui.sh"
readonly SCRIPT_VERSION="2.0.0"
readonly WATERMARK_LINE="Oktanetflow | Copyright © 2026 Oktanetflow"
readonly BRAND_HEADER="${WATERMARK_LINE}\nDocs & Lab: https://oktanetflow.vercel.app/"
readonly TUI_BACKTITLE="Oktanetflow Proxmox VE Production VM Creator TUI v${SCRIPT_VERSION} | Copyright © 2026 Oktanetflow | https://oktanetflow.vercel.app/"

# Persistent Image Cache Directory (avoids redundant 500-700MB downloads)
IMAGE_CACHE_DIR="${IMAGE_CACHE_DIR:-/var/lib/vz/template/cache}"
CLI_CACHE_DIR_SET=0
CLEANUP_DOWNLOADED_IMAGE=0
DOWNLOADED_IN_THIS_RUN=0
REMOTE_IMAGE_BYTES=0

# Default VM Configuration (Approved Spec Defaults)
PROFILE="server"                  # server | desktop-cloudinit | desktop-iso
OS_KEY=""                         # ubuntu-2604 | ubuntu-2404 | debian-13 | alma-9 | ...
OS_FAMILY="deb"                   # deb | rhel | iso
OS_LABEL=""
OS_IMAGE_URL=""
CUSTOM_IMAGE_PATH=""
ISO_VOLUME=""                     # e.g., local:iso/ubuntu-24.04-desktop-amd64.iso
ISO_OS_TYPE="l26"                 # l26 | win11 | win10

VMID=""
VM_NAME=""
TARGET_STORAGE=""
SNIPPET_STORAGE=""
SNIPPET_DIR=""

CPU_TYPE="x86-64-v2-AES"          # Approved default: cluster live-migration safe
CPU_CORES=2
CPU_SOCKETS=1
MEMORY_MB=2048
DISK_SIZE="20G"
BIOS_TYPE=""                      # Auto: seabios (server) / ovmf (desktop & iso)
DISPLAY_TYPE=""                   # Auto: serial0 (server) / virtio-gpu (desktop)
ENABLE_AUDIO=0
ENABLE_TPM=0
ONBOOT=1

NET_BRIDGE=""
NET_VLAN=""
IP_CONFIG="dhcp"                  # dhcp | CIDR (e.g. 10.20.0.51/24)
IP_GATEWAY=""
DNS_SERVERS=""

CI_USER="ops"
CI_PASSWORD=""
CI_SSH_KEY_FILE=""

DESKTOP_ENV="xfce"                # xfce | gnome | kde
ENABLE_XRDP=0
INSTALL_QGA_SNIPPET=1

CONVERT_TEMPLATE=0
START_AFTER=0
SKIP_CACHE_REFRESH=0
DRY_RUN=0
AUTO_YES=0

# CLI Override Trackers
CLI_PROFILE_SET=0
CLI_OS_SET=0
CLI_VMID_SET=0
CLI_NAME_SET=0
CLI_STORAGE_SET=0
CLI_HW_SET=0
CLI_NET_SET=0
CLI_CI_SET=0
CLI_DESKTOP_SET=0
CLI_BIOS_SET=0
CLI_CPU_SET=0
CLI_ACTION_SET=0

# ANSI Colors
readonly BOLD='\033[1m'
readonly DIM='\033[2m'
readonly NC='\033[0m'
readonly BLUE='\033[0;34m'
readonly CYAN='\033[0;36m'
readonly GREEN='\033[0;32m'
readonly YELLOW='\033[1;33m'
readonly RED='\033[0;31m'

# Runtime State & Single-Pass Caches
TUI_BIN=""
TERM_ROWS=24
TERM_COLS=80
TUI_H=22
TUI_W=80
TUI_LIST_H=12
LOG_FILE=""
PVE_MAJOR=8
VM_CREATED_BY_THIS_RUN=0

declare -A USED_VMIDS=()
declare -a IMAGE_STORAGES=()
declare -A STORAGE_TYPE=()
declare -A STORAGE_AVAIL_FMT=()
declare -A STORAGE_PATH=()
declare -a SNIPPET_STORAGES=()
declare -a ISO_STORAGES=()
declare -a BRIDGES=()

# Performance Telemetry Timings
T_DISCOVER_S=0
T_IMAGE_S=0
T_CREATE_S=0
T_IMPORT_S=0
T_CONFIG_S=0
IMAGE_CACHE_STATUS="N/A"

# ==============================================================================
# PRODUCTION OS CATALOG (Verified Official Upstream 2026 Cloud Images)
# ==============================================================================
declare -a OS_CATALOG_ORDER=(
    "ubuntu-2604"
    "ubuntu-2404"
    "ubuntu-2204"
    "debian-13"
    "debian-12"
    "alma-10"
    "alma-9"
    "rocky-10"
    "rocky-9"
    "centos-9"
    "custom-img"
)

declare -A OS_CATALOG_FAMILY=(
    ["ubuntu-2604"]="deb"
    ["ubuntu-2404"]="deb"
    ["ubuntu-2204"]="deb"
    ["debian-13"]="deb"
    ["debian-12"]="deb"
    ["alma-10"]="rhel"
    ["alma-9"]="rhel"
    ["rocky-10"]="rhel"
    ["rocky-9"]="rhel"
    ["centos-9"]="rhel"
    ["custom-img"]="deb"
)

declare -A OS_CATALOG_LABEL=(
    ["ubuntu-2604"]="Ubuntu 26.04 LTS (Resolute) [.deb Cloud-Init]"
    ["ubuntu-2404"]="Ubuntu 24.04 LTS (Noble)    [.deb Cloud-Init]"
    ["ubuntu-2204"]="Ubuntu 22.04 LTS (Jammy)    [.deb Cloud-Init]"
    ["debian-13"]="Debian 13 (Trixie)          [.deb Cloud-Init]"
    ["debian-12"]="Debian 12 (Bookworm)        [.deb Cloud-Init]"
    ["alma-10"]="AlmaLinux 10                [RHEL Cloud-Init]"
    ["alma-9"]="AlmaLinux 9                 [RHEL Cloud-Init]"
    ["rocky-10"]="Rocky Linux 10              [RHEL Cloud-Init]"
    ["rocky-9"]="Rocky Linux 9               [RHEL Cloud-Init]"
    ["centos-9"]="CentOS Stream 9             [RHEL Cloud-Init]"
    ["custom-img"]="Custom QCOW2/IMG URL or Local Image Path"
)

declare -A OS_CATALOG_URL=(
    ["ubuntu-2604"]="https://cloud-images.ubuntu.com/resolute/current/resolute-server-cloudimg-amd64.img"
    ["ubuntu-2404"]="https://cloud-images.ubuntu.com/noble/current/noble-server-cloudimg-amd64.img"
    ["ubuntu-2204"]="https://cloud-images.ubuntu.com/jammy/current/jammy-server-cloudimg-amd64.img"
    ["debian-13"]="https://cloud.debian.org/images/cloud/trixie/latest/debian-13-genericcloud-amd64.qcow2"
    ["debian-12"]="https://cloud.debian.org/images/cloud/bookworm/latest/debian-12-genericcloud-amd64.qcow2"
    ["alma-10"]="https://repo.almalinux.org/almalinux/10/cloud/x86_64/images/AlmaLinux-10-GenericCloud-latest.x86_64.qcow2"
    ["alma-9"]="https://repo.almalinux.org/almalinux/9/cloud/x86_64/images/AlmaLinux-9-GenericCloud-latest.x86_64.qcow2"
    ["rocky-10"]="https://dl.rockylinux.org/pub/rocky/10/images/x86_64/Rocky-10-GenericCloud.latest.x86_64.qcow2"
    ["rocky-9"]="https://download.rockylinux.org/pub/rocky/9/images/x86_64/Rocky-9-GenericCloud.latest.x86_64.qcow2"
    ["centos-9"]="https://cloud.centos.org/centos/9-stream/x86_64/images/CentOS-Stream-GenericCloud-9-latest.x86_64.qcow2"
    ["custom-img"]=""
)

declare -A OS_CATALOG_FILE=(
    ["ubuntu-2604"]="resolute-server-cloudimg-amd64.img"
    ["ubuntu-2404"]="noble-server-cloudimg-amd64.img"
    ["ubuntu-2204"]="jammy-server-cloudimg-amd64.img"
    ["debian-13"]="debian-13-genericcloud-amd64.qcow2"
    ["debian-12"]="debian-12-genericcloud-amd64.qcow2"
    ["alma-10"]="AlmaLinux-10-GenericCloud-latest.x86_64.qcow2"
    ["alma-9"]="AlmaLinux-9-GenericCloud-latest.x86_64.qcow2"
    ["rocky-10"]="Rocky-10-GenericCloud.latest.x86_64.qcow2"
    ["rocky-9"]="Rocky-9-GenericCloud.latest.x86_64.qcow2"
    ["centos-9"]="CentOS-Stream-GenericCloud-9-latest.x86_64.qcow2"
    ["custom-img"]=""
)

# ==============================================================================
# HELP & CLI ARGUMENT PARSING
# ==============================================================================
show_help() {
    cat <<EOF
${WATERMARK_LINE}
Website: https://oktanetflow.vercel.app/

Usage:
  bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/${SCRIPT_NAME} | tr -d '\r')
  ./${SCRIPT_NAME} [OPTIONS]

Profile & OS Options:
      --profile <TYPE>       server | desktop-cloudinit | desktop-iso (default: server)
      --os <KEY>             ubuntu-2604 | ubuntu-2404 | ubuntu-2204 | debian-13 | debian-12
                             alma-10 | alma-9 | rocky-10 | rocky-9 | centos-9 | custom-img
      --image <URL|PATH>     Custom cloud image URL or local file path (sets --os custom-img)
      --os-family <FAM>      deb | rhel (for custom-img snippets, default: deb)
      --iso <STORAGE:iso/F>  ISO volume for desktop-iso (e.g., local:iso/ubuntu-desktop.iso)
      --ostype <TYPE>        Proxmox ostype for ISO mode: l26 | win11 | win10 (default: l26)
      --desktop <DE>         xfce | gnome | kde (for desktop-cloudinit, default: xfce)
      --xrdp                 Install & enable XRDP on Cloud-Init Desktop VMs
      --tpm                  Add vTPM 2.0 state disk (for Windows 11 / Secure Boot)

VM Identity & Hardware:
      --vmid <ID>            Numeric VMID (auto-suggests next free ID if omitted)
      --name <HOSTNAME>      VM name (RFC1123 hostname)
  -s, --storage <NAME>       Target VM disk storage (e.g., local-lvm)
      --cpu <TYPE>           CPU type (default: x86-64-v2-AES; or host)
      --cores <N>            vCPU cores (default: 2 server / 4 desktop)
      --memory <MiB>         Memory in MiB (default: 2048 server / 4096 desktop)
      --disk <SIZE>          OS disk size (default: 20G server / 40G desktop)
      --bios <TYPE>          seabios | ovmf (default: seabios server / ovmf desktop)
      --display <TYPE>       serial0 | virtio-gpu | qxl | std

Network & Cloud-Init:
      --bridge <VMBR>        Network bridge (default: auto-detected vmbr0)
      --vlan <TAG>           Optional VLAN tag (1-4094)
      --ip <dhcp|CIDR>       IP config: dhcp or static CIDR (e.g., 10.20.0.51/24)
      --gw <IP>              Gateway IP (for static CIDR)
      --dns <IP[,IP]>        DNS nameservers (e.g., 1.1.1.1,8.8.8.8)
      --ci-user <USER>       Cloud-Init username (default: ops)
      --ci-password <PASS>   Cloud-Init password (redacted in all logs)
      --ssh-key <PATH>       Path to SSH public key file

Execution & Performance:
      --cache-dir <PATH>     Override cloud image cache dir (default: /var/lib/vz/template/cache)
      --no-cache             Delete downloaded cloud image after disk import (saves root space)
      --template             Convert VM to reusable Proxmox Cloud-Init template
      --start                Start VM immediately after creation
      --offline-cache        Use existing local cached image without remote ETag check
      --no-onboot            Set onboot=0 (default: onboot=1)
      --dry-run              Preview full provisioning plan & commands without creating VM
      --yes                  Skip confirmation prompt
  -h, --help                 Show this help message
EOF
}

parse_args() {
    while [[ $# -gt 0 ]]; do
        case "$1" in
            --profile)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                [[ "$2" =~ ^(server|desktop-cloudinit|desktop-iso)$ ]] || { echo "[ERROR] Invalid --profile: $2" >&2; exit 2; }
                PROFILE="$2"; CLI_PROFILE_SET=1; shift 2 ;;
            --os)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                OS_KEY="$2"; CLI_OS_SET=1; shift 2 ;;
            --image)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                OS_KEY="custom-img"; CUSTOM_IMAGE_PATH="$2"; CLI_OS_SET=1; shift 2 ;;
            --os-family)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                [[ "$2" =~ ^(deb|rhel)$ ]] || { echo "[ERROR] --os-family must be deb or rhel" >&2; exit 2; }
                OS_FAMILY="$2"; shift 2 ;;
            --iso)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                ISO_VOLUME="$2"; PROFILE="desktop-iso"; CLI_PROFILE_SET=1; CLI_OS_SET=1; shift 2 ;;
            --ostype)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                ISO_OS_TYPE="$2"; shift 2 ;;
            --desktop)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                [[ "$2" =~ ^(xfce|gnome|kde)$ ]] || { echo "[ERROR] --desktop must be xfce, gnome, or kde" >&2; exit 2; }
                DESKTOP_ENV="$2"; CLI_DESKTOP_SET=1; shift 2 ;;
            --xrdp)
                ENABLE_XRDP=1; CLI_DESKTOP_SET=1; shift ;;
            --tpm)
                ENABLE_TPM=1; shift ;;
            --vmid)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                [[ "$2" =~ ^[0-9]+$ ]] || { echo "[ERROR] --vmid must be numeric" >&2; exit 2; }
                VMID="$2"; CLI_VMID_SET=1; shift 2 ;;
            --name)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                VM_NAME="$2"; CLI_NAME_SET=1; shift 2 ;;
            -s|--storage)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                TARGET_STORAGE="$2"; CLI_STORAGE_SET=1; shift 2 ;;
            --cpu)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                CPU_TYPE="$2"; CLI_CPU_SET=1; shift 2 ;;
            --cores)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                [[ "$2" =~ ^[1-9][0-9]*$ ]] || { echo "[ERROR] Invalid --cores: $2" >&2; exit 2; }
                CPU_CORES="$2"; CLI_HW_SET=1; shift 2 ;;
            --memory)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                [[ "$2" =~ ^[1-9][0-9]*$ ]] || { echo "[ERROR] Invalid --memory: $2" >&2; exit 2; }
                MEMORY_MB="$2"; CLI_HW_SET=1; shift 2 ;;
            --disk)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                DISK_SIZE="$2"; CLI_HW_SET=1; shift 2 ;;
            --bios)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                [[ "$2" =~ ^(seabios|ovmf)$ ]] || { echo "[ERROR] --bios must be seabios or ovmf" >&2; exit 2; }
                BIOS_TYPE="$2"; CLI_BIOS_SET=1; shift 2 ;;
            --display)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                DISPLAY_TYPE="$2"; shift 2 ;;
            --bridge)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                NET_BRIDGE="$2"; CLI_NET_SET=1; shift 2 ;;
            --vlan)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                NET_VLAN="$2"; CLI_NET_SET=1; shift 2 ;;
            --ip)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                IP_CONFIG="$2"; CLI_NET_SET=1; shift 2 ;;
            --gw)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                IP_GATEWAY="$2"; CLI_NET_SET=1; shift 2 ;;
            --dns)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                DNS_SERVERS="$2"; CLI_NET_SET=1; shift 2 ;;
            --ci-user)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                CI_USER="$2"; CLI_CI_SET=1; shift 2 ;;
            --ci-password)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                CI_PASSWORD="$2"; CLI_CI_SET=1; shift 2 ;;
            --ssh-key)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                CI_SSH_KEY_FILE="$2"; CLI_CI_SET=1; shift 2 ;;
            --cache-dir)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                IMAGE_CACHE_DIR="${2%/}"; CLI_CACHE_DIR_SET=1; shift 2 ;;
            --no-cache)
                CLEANUP_DOWNLOADED_IMAGE=1; shift ;;
            --template)
                CONVERT_TEMPLATE=1; START_AFTER=0; CLI_ACTION_SET=1; shift ;;
            --start)
                START_AFTER=1; CONVERT_TEMPLATE=0; CLI_ACTION_SET=1; shift ;;
            --offline-cache)
                SKIP_CACHE_REFRESH=1; shift ;;
            --no-onboot)
                ONBOOT=0; shift ;;
            --dry-run)
                DRY_RUN=1; shift ;;
            --yes)
                AUTO_YES=1; shift ;;
            -h|--help)
                show_help; exit 0 ;;
            *)
                echo "[ERROR] Unknown option: $1 (use --help)" >&2; exit 2 ;;
        esac
    done
}

# ==============================================================================
# LOGGING, REDACTION & FORMATTING HELPERS
# ==============================================================================
init_logging() {
    if [[ -w "/var/log" ]]; then
        LOG_FILE="/var/log/pve-vm-creator-tui-$(date '+%Y%m%d-%H%M%S').log"
    elif [[ -w "/tmp" ]]; then
        LOG_FILE="/tmp/pve-vm-creator-tui-$(date '+%Y%m%d-%H%M%S').log"
    else
        LOG_FILE=""
    fi
}

redact_secrets() {
    sed -E 's/(--cipassword[[:space:]]+)[^[:space:]]+/\1********/g'
}

log_msg() {
    local msg="$1"
    local safe_msg
    safe_msg=$(printf '%s' "${msg}" | redact_secrets)
    printf '%b\n' "${safe_msg}"
    if [[ -n "${LOG_FILE}" ]]; then
        printf '%b\n' "${safe_msg}" | sed -E $'s/\x1B\\[[0-9;]*[mK]//g' >> "${LOG_FILE}" 2>/dev/null || true
    fi
}

print_banner() {
    echo -e "${BOLD}${BLUE}============================================================================${NC}"
    echo -e "${BOLD}${CYAN}        OKTANETFLOW PROXMOX VE PRODUCTION VM CREATOR (TUI / CLOUD-INIT)     ${NC}"
    echo -e "${CYAN}${BRAND_HEADER}${NC}"
    echo -e "${BOLD}${BLUE}============================================================================${NC}"
}

print_footer() {
    local status_text="${1:-VM provisioning completed successfully.}"
    echo ""
    echo -e "${BOLD}${BLUE}============================================================================${NC}"
    echo -e "${GREEN}${status_text}${NC}"
    echo -e "${BOLD}${BLUE}----------------------------------------------------------------------------${NC}"
    echo -e "${CYAN}${BRAND_HEADER}${NC}"
    echo -e "${BOLD}${BLUE}============================================================================${NC}"
}

format_bytes() {
    local bytes="${1:-0}"
    awk -v b="${bytes}" 'BEGIN {
        if (b >= 1099511627776)      printf "%.2f TiB", b / 1099511627776
        else if (b >= 1073741824)    printf "%.2f GiB", b / 1073741824
        else if (b >= 1048576)       printf "%.1f MiB", b / 1048576
        else if (b >= 1024)          printf "%.0f KiB", b / 1024
        else                         printf "%d B", b
    }'
}

format_duration() {
    local total_sec="${1:-0}"
    local m=$(( total_sec / 60 ))
    local s=$(( total_sec % 60 ))
    if (( m > 0 )); then
        printf '%dm %02ds' "${m}" "${s}"
    else
        printf '%ds' "${s}"
    fi
}

normalize_disk_size() {
    local sz="${1^^}"
    sz="${sz// /}"
    if [[ "${sz}" =~ ^[0-9]+$ ]]; then
        printf '%sG' "${sz}"
    else
        printf '%s' "${sz}"
    fi
}

validate_ipv4() {
    local ip="$1"
    [[ "${ip}" =~ ^([0-9]{1,3})\.([0-9]{1,3})\.([0-9]{1,3})\.([0-9]{1,3})$ ]] || return 1
    local o1="${BASH_REMATCH[1]}" o2="${BASH_REMATCH[2]}" o3="${BASH_REMATCH[3]}" o4="${BASH_REMATCH[4]}"
    (( 10#${o1} <= 255 && 10#${o2} <= 255 && 10#${o3} <= 255 && 10#${o4} <= 255 ))
}

validate_ipv4_cidr() {
    local cidr="$1"
    [[ "${cidr}" == */* ]] || return 1
    local ip="${cidr%/*}"
    local mask="${cidr#*/}"
    [[ "${mask}" =~ ^[0-9]{1,2}$ ]] || return 1
    (( 10#${mask} >= 0 && 10#${mask} <= 32 )) || return 1
    validate_ipv4 "${ip}"
}

# ==============================================================================
# TUI ENGINE (whiptail / dialog / pure-Bash fallback, /dev/tty safe)
# ==============================================================================
detect_tui() {
    if ! ( exec 8<>/dev/tty ) 2>/dev/null; then
        TUI_BIN="none"
        return 0
    fi

    if command -v whiptail >/dev/null 2>&1; then
        TUI_BIN="whiptail"
    elif command -v dialog >/dev/null 2>&1; then
        TUI_BIN="dialog"
    else
        TUI_BIN="fallback"
    fi

    local size_out=""
    size_out=$(stty size </dev/tty 2>/dev/null || true)
    if [[ "${size_out}" =~ ^([0-9]+)[[:space:]]+([0-9]+)$ ]]; then
        TERM_ROWS="${BASH_REMATCH[1]}"
        TERM_COLS="${BASH_REMATCH[2]}"
    fi

    TUI_H=$(( TERM_ROWS - 4 ))
    TUI_W=$(( TERM_COLS - 6 ))
    (( TUI_H < 20 )) && TUI_H=20
    (( TUI_H > 34 )) && TUI_H=34
    (( TUI_W < 76 )) && TUI_W=76
    (( TUI_W > 114 )) && TUI_W=114
    TUI_LIST_H=$(( TUI_H - 9 ))
    (( TUI_LIST_H < 6 )) && TUI_LIST_H=6
}

tui_msgbox() {
    local title="$1" text="$2"
    if [[ "${TUI_BIN}" == "whiptail" || "${TUI_BIN}" == "dialog" ]]; then
        "${TUI_BIN}" --backtitle "${TUI_BACKTITLE}" --title "${title}" \
            --msgbox "${text}" 14 76 </dev/tty >/dev/tty 2>&1 || true
    else
        echo -e "\n${BOLD}${YELLOW}[${title}]${NC}\n${text}\n" >/dev/tty
        read -r -p "Press Enter to continue..." _ </dev/tty || true
    fi
}

tui_yesno() {
    local title="$1" text="$2"
    if [[ "${TUI_BIN}" == "whiptail" || "${TUI_BIN}" == "dialog" ]]; then
        "${TUI_BIN}" --backtitle "${TUI_BACKTITLE}" --title "${title}" \
            --yesno "${text}" "${TUI_H}" "${TUI_W}" </dev/tty >/dev/tty 2>&1
        return $?
    else
        local ans=""
        echo -e "\n${BOLD}${CYAN}=== ${title} ===${NC}\n${text}" >/dev/tty
        read -r -p "Proceed? [y/N]: " ans </dev/tty || return 1
        [[ "${ans,,}" == "y" || "${ans,,}" == "yes" ]]
        return $?
    fi
}

tui_inputbox() {
    local title="$1" prompt="$2" default_val="${3:-}"
    local result=""
    if [[ "${TUI_BIN}" == "whiptail" || "${TUI_BIN}" == "dialog" ]]; then
        result=$("${TUI_BIN}" --backtitle "${TUI_BACKTITLE}" --title "${title}" \
            --inputbox "${prompt}" 12 "${TUI_W}" "${default_val}" \
            3>&1 1>/dev/tty 2>&3 </dev/tty) || return 1
        printf '%s' "${result}"
        return 0
    else
        echo -e "\n${BOLD}${CYAN}=== ${title} ===${NC}\n${prompt}" >/dev/tty
        read -r -p "[${default_val}]: " result </dev/tty || return 1
        printf '%s' "${result:-${default_val}}"
        return 0
    fi
}

tui_passwordbox() {
    local title="$1" prompt="$2"
    local result=""
    if [[ "${TUI_BIN}" == "whiptail" || "${TUI_BIN}" == "dialog" ]]; then
        result=$("${TUI_BIN}" --backtitle "${TUI_BACKTITLE}" --title "${title}" \
            --passwordbox "${prompt}" 12 "${TUI_W}" \
            3>&1 1>/dev/tty 2>&3 </dev/tty) || return 1
        printf '%s' "${result}"
        return 0
    else
        echo -e "\n${BOLD}${CYAN}=== ${title} ===${NC}\n${prompt}" >/dev/tty
        read -rs -p "Password (hidden, leave blank for SSH key only): " result </dev/tty || return 1
        echo "" >/dev/tty
        printf '%s' "${result}"
        return 0
    fi
}

tui_menu() {
    local title="$1" prompt="$2"
    shift 2
    local -a items=("$@")
    local result=""

    if [[ "${TUI_BIN}" == "whiptail" || "${TUI_BIN}" == "dialog" ]]; then
        result=$("${TUI_BIN}" --backtitle "${TUI_BACKTITLE}" --title "${title}" \
            --menu "${prompt}" "${TUI_H}" "${TUI_W}" "${TUI_LIST_H}" \
            "${items[@]}" 3>&1 1>/dev/tty 2>&3 </dev/tty) || return 1
        printf '%s' "${result}"
        return 0
    else
        echo -e "\n${BOLD}${CYAN}=== ${title} ===${NC}\n${prompt}" >/dev/tty
        local idx=1 i
        local -a tags=()
        for (( i = 0; i < ${#items[@]}; i += 2 )); do
            printf '  [%2d] %-18s %s\n' "${idx}" "${items[i]}" "${items[i+1]}" >/dev/tty
            tags+=("${items[i]}")
            (( ++idx ))
        done
        local pick=""
        read -r -p "Select number (1-${#tags[@]}, or q to quit): " pick </dev/tty || return 1
        [[ "${pick,,}" == "q" ]] && return 1
        if [[ "${pick}" =~ ^[0-9]+$ ]] && (( pick >= 1 && pick <= ${#tags[@]} )); then
            printf '%s' "${tags[pick-1]}"
            return 0
        fi
        return 1
    fi
}

# ==============================================================================
# PERFORMANCE-OPTIMIZED SINGLE-PASS PROXMOX DISCOVERY
# ==============================================================================
discover_proxmox_resources() {
    local t0="${SECONDS}"

    # Detect Proxmox VE major version (PVE 8+ supports native `import-from` & `qm disk resize`)
    if command -v pveversion >/dev/null 2>&1; then
        local ver
        ver=$(pveversion 2>/dev/null | awk -F'/' '{ split($2, a, "."); print a[1] }')
        [[ "${ver}" =~ ^[0-9]+$ ]] && PVE_MAJOR="${ver}"
    fi

    # 1. Single pass used VMIDs (qm list + pct list) -> guarantees collision-free next VMID
    USED_VMIDS=()
    local id rest
    if command -v qm >/dev/null 2>&1; then
        while read -r id rest; do
            [[ "${id}" =~ ^[0-9]+$ ]] && USED_VMIDS["${id}"]=1
        done < <(qm list 2>/dev/null || true)
    fi
    if command -v pct >/dev/null 2>&1; then
        while read -r id rest; do
            [[ "${id}" =~ ^[0-9]+$ ]] && USED_VMIDS["${id}"]=1
        done < <(pct list 2>/dev/null || true)
    fi

    # 2. Single `pvesm status` + single `/etc/pve/storage.cfg` awk pass
    IMAGE_STORAGES=()
    SNIPPET_STORAGES=()
    ISO_STORAGES=()
    STORAGE_TYPE=()
    STORAGE_AVAIL_FMT=()
    STORAGE_PATH=()

    local -A active_st=()
    if command -v pvesm >/dev/null 2>&1; then
        local sname stype sstatus stotal sused savail spct
        while read -r sname stype sstatus stotal sused savail spct; do
            [[ "${sname}" == "Name" || -z "${sname}" ]] && continue
            [[ "${sstatus}" != "active" ]] && continue
            active_st["${sname}"]=1
            STORAGE_TYPE["${sname}"]="${stype}"
            if [[ "${savail}" =~ ^[0-9]+$ ]]; then
                STORAGE_AVAIL_FMT["${sname}"]=$(format_bytes "$(( savail * 1024 ))")
            else
                STORAGE_AVAIL_FMT["${sname}"]="N/A"
            fi
        done < <(pvesm status 2>/dev/null || true)
    fi

    local cfg_file="${PVE_STORAGE_CFG:-/etc/pve/storage.cfg}"
    if [[ -r "${cfg_file}" ]]; then
        local sid spath scontent
        while IFS=$'\t' read -r sid spath scontent; do
            [[ -n "${sid}" ]] || continue
            [[ -n "${spath}" ]] && STORAGE_PATH["${sid}"]="${spath%/}"
            # If pvesm returned active list, skip inactive storages
            if (( ${#active_st[@]} > 0 )) && [[ -z "${active_st["${sid}"]:-}" ]]; then
                continue
            fi
            [[ "${scontent}" == *"images"* ]]   && IMAGE_STORAGES+=("${sid}")
            [[ "${scontent}" == *"snippets"* ]] && SNIPPET_STORAGES+=("${sid}")
            [[ "${scontent}" == *"iso"* ]]      && ISO_STORAGES+=("${sid}")
        done < <(
            awk '
                /^[a-z]+:[[:space:]]+/ {
                    if (sid != "") printf "%s\t%s\t%s\n", sid, path, content
                    sid = $2; path = ""; content = ""
                }
                /^[[:space:]]+path[[:space:]]+/    { path = $2 }
                /^[[:space:]]+content[[:space:]]+/ { content = $2 }
                END { if (sid != "") printf "%s\t%s\t%s\n", sid, path, content }
            ' "${cfg_file}" 2>/dev/null || true
        )
    elif (( ${#active_st[@]} > 0 )); then
        # Fallback if storage.cfg is unreadable (e.g. non-root dry-run)
        local k
        for k in "${!active_st[@]}"; do
            IMAGE_STORAGES+=("${k}")
        done
    fi

    # 3. Pure sysfs network bridge discovery (zero forks)
    BRIDGES=()
    local bpath bname
    for bpath in /sys/class/net/vmbr*; do
        [[ -e "${bpath}" ]] || continue
        bname="${bpath##*/}"
        BRIDGES+=("${bname}")
    done
    (( ${#BRIDGES[@]} == 0 )) && BRIDGES=("vmbr0")

    T_DISCOVER_S=$(( SECONDS - t0 ))
}

suggest_next_vmid() {
    local candidate="${1:-200}"
    while [[ -n "${USED_VMIDS["${candidate}"]:-}" ]]; do
        (( ++candidate ))
    done
    echo "${candidate}"
}

# ==============================================================================
# TUI WIZARD STEPS
# ==============================================================================
step_select_profile_and_os() {
    # Step 1: Deployment Profile
    if (( CLI_PROFILE_SET == 0 )); then
        PROFILE=$(tui_menu "Step 1/7: Select VM Deployment Profile" \
            "Choose the production VM architecture to provision:" \
            "server"            "Production Server VM (Cloud-Init, SeaBIOS, Serial Console, VirtIO-SCSI)" \
            "desktop-cloudinit" "Desktop VM — Cloud-Init Linux (OVMF UEFI, VirtIO-GPU/SPICE, XFCE/GNOME/KDE)" \
            "desktop-iso"       "Desktop / Custom VM — ISO Installer (OVMF UEFI, SPICE/GPU, Optional TPM 2.0)") \
            || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }
    fi

    # Apply profile-aware defaults (only when not explicitly set via CLI)
    if [[ "${PROFILE}" == "server" ]]; then
        (( CLI_BIOS_SET == 0 )) && BIOS_TYPE="seabios"
        [[ -z "${DISPLAY_TYPE}" ]] && DISPLAY_TYPE="serial0"
        if (( CLI_HW_SET == 0 )); then
            CPU_CORES=2; MEMORY_MB=2048; DISK_SIZE="20G"
        fi
    else
        (( CLI_BIOS_SET == 0 )) && BIOS_TYPE="ovmf"
        [[ -z "${DISPLAY_TYPE}" ]] && DISPLAY_TYPE="virtio-gpu,memory=64"
        ENABLE_AUDIO=1
        if (( CLI_HW_SET == 0 )); then
            CPU_CORES=4; MEMORY_MB=4096; DISK_SIZE="40G"
        fi
    fi

    # Step 2: OS / Image Selection
    if [[ "${PROFILE}" == "desktop-iso" ]]; then
        OS_FAMILY="iso"
        if [[ -z "${ISO_VOLUME}" ]]; then
            local -a iso_items=()
            local st vol
            for st in "${ISO_STORAGES[@]}"; do
                while read -r vol _; do
                    [[ "${vol}" == *":iso/"* ]] || continue
                    iso_items+=("${vol}" "ISO on storage '${st}'")
                done < <(pvesm list "${st}" -content iso 2>/dev/null || true)
            done
            iso_items+=("CUSTOM" "Enter ISO volume ID manually (e.g., local:iso/ubuntu-desktop.iso)...")
            iso_items+=("NONE"   "Create Desktop VM without ISO attached (attach later)")

            local ichoice
            ichoice=$(tui_menu "Step 2/7: Select Desktop Installer ISO" \
                "Select an ISO image from your Proxmox ISO storages:" \
                "${iso_items[@]}") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }

            if [[ "${ichoice}" == "CUSTOM" ]]; then
                ISO_VOLUME=$(tui_inputbox "Custom ISO Volume" \
                    "Enter Proxmox ISO volume ID (e.g., local:iso/ubuntu-24.04-desktop-amd64.iso):" \
                    "local:iso/") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }
            elif [[ "${ichoice}" == "NONE" ]]; then
                ISO_VOLUME=""
            else
                ISO_VOLUME="${ichoice}"
            fi

            ISO_OS_TYPE=$(tui_menu "Guest OS Type (ISO Mode)" \
                "Select Proxmox guest OS profile for hardware optimization:" \
                "l26"   "Linux Desktop (Ubuntu Desktop / Debian / Fedora / Mint)" \
                "win11" "Windows 11 (Enables UEFI Secure Boot Keys + vTPM 2.0)" \
                "win10" "Windows 10 / Server (UEFI)") \
                || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }

            [[ "${ISO_OS_TYPE}" == "win11" ]] && ENABLE_TPM=1
        fi
        OS_LABEL="ISO Desktop (${ISO_OS_TYPE} | ${ISO_VOLUME:-no ISO})"
        return 0
    fi

    # Cloud-Init OS Catalog Selection (for `server` & `desktop-cloudinit`)
    if (( CLI_OS_SET == 0 )); then
        local -a os_menu=()
        local key
        for key in "${OS_CATALOG_ORDER[@]}"; do
            os_menu+=("${key}" "${OS_CATALOG_LABEL["${key}"]}")
        done

        OS_KEY=$(tui_menu "Step 2/7: Select Production OS (.deb / RHEL Cloud-Init)" \
            "Official upstream QCOW2 images are cached locally in ${IMAGE_CACHE_DIR}:" \
            "${os_menu[@]}") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }
    fi

    if [[ -z "${OS_CATALOG_LABEL["${OS_KEY}"]:-}" ]]; then
        echo -e "${RED}[ERROR] Unknown --os key '${OS_KEY}'. Use --help to see supported OS keys.${NC}" >&2
        exit 2
    fi

    if [[ "${OS_KEY}" == "custom-img" ]]; then
        if [[ -z "${CUSTOM_IMAGE_PATH}" ]]; then
            CUSTOM_IMAGE_PATH=$(tui_inputbox "Custom Cloud Image" \
                "Enter HTTPS URL or local file path to a QCOW2/IMG cloud image:" \
                "") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }
            OS_FAMILY=$(tui_menu "Custom Image OS Family" \
                "Select package manager family (used for guest-agent/desktop snippets):" \
                "deb"  "Debian / Ubuntu family (apt)" \
                "rhel" "RHEL / AlmaLinux / Rocky / CentOS family (dnf)") \
                || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }
        fi
        OS_LABEL="Custom Cloud Image (${OS_FAMILY})"
        OS_IMAGE_URL="${CUSTOM_IMAGE_PATH}"
    else
        OS_FAMILY="${OS_CATALOG_FAMILY["${OS_KEY}"]}"
        OS_LABEL="${OS_CATALOG_LABEL["${OS_KEY}"]}"
        OS_IMAGE_URL="${OS_CATALOG_URL["${OS_KEY}"]}"
    fi

    # Desktop Environment selection for `desktop-cloudinit`
    if [[ "${PROFILE}" == "desktop-cloudinit" && "${CLI_DESKTOP_SET}" -eq 0 && "${AUTO_YES}" -eq 0 ]]; then
        DESKTOP_ENV=$(tui_menu "Desktop Environment (Cloud-Init First-Boot)" \
            "Select the Linux Desktop Environment to install via Proxmox vendor snippet:" \
            "xfce"  "XFCE4 + LightDM (Lightweight, fastest over SPICE/noVNC & XRDP — Recommended)" \
            "gnome" "GNOME Desktop (Full modern workstation experience)" \
            "kde"   "KDE Plasma Desktop (Feature-rich workstation)") \
            || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }

        if tui_yesno "Enable Remote Desktop (XRDP)?" \
            "Install and enable XRDP (TCP port 3389) so users can connect via Windows RDP / Remmina in addition to Proxmox SPICE/noVNC?"; then
            ENABLE_XRDP=1
        else
            ENABLE_XRDP=0
        fi
    fi
}

step_identity_and_storage() {
    # Step 3: VMID & Name
    local suggested_id
    suggested_id=$(suggest_next_vmid "$( [[ "${PROFILE}" == "server" ]] && echo 200 || echo 400 )")

    if (( CLI_VMID_SET == 0 && AUTO_YES == 1 )); then
        VMID="${suggested_id}"
    elif (( CLI_VMID_SET == 0 )); then
        while true; do
            VMID=$(tui_inputbox "Step 3a/7: VM ID" \
                "Enter a unique numeric VMID (next available on this node: ${suggested_id}):" \
                "${suggested_id}") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }
            VMID="${VMID// /}"
            if ! [[ "${VMID}" =~ ^[1-9][0-9]*$ ]] || (( VMID < 100 )); then
                tui_msgbox "Invalid VMID" "VMID must be an integer >= 100."
                continue
            fi
            if [[ -n "${USED_VMIDS["${VMID}"]:-}" ]]; then
                tui_msgbox "VMID Already Exists" "VMID ${VMID} is already in use on this Proxmox node.\nPlease choose a free VMID (suggested: ${suggested_id})."
                continue
            fi
            break
        done
    else
        if [[ -n "${USED_VMIDS["${VMID}"]:-}" ]]; then
            echo -e "${RED}[ERROR] VMID ${VMID} already exists on this node. Aborting to prevent overwrite.${NC}" >&2
            exit 1
        fi
    fi

    if (( CLI_NAME_SET == 0 )); then
        local default_name
        if [[ "${PROFILE}" == "desktop-iso" ]]; then
            default_name="desktop-${ISO_OS_TYPE}-${VMID}"
        elif [[ "${PROFILE}" == "desktop-cloudinit" ]]; then
            default_name="${OS_KEY}-desktop-${VMID}"
        else
            default_name="${OS_KEY}-${VMID}"
        fi
        if (( AUTO_YES == 1 )); then
            VM_NAME="${default_name}"
        else
            VM_NAME=$(tui_inputbox "Step 3b/7: VM Hostname" \
                "Enter VM name (alphanumeric and hyphens only, e.g., prod-web-01):" \
                "${default_name}") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }
            VM_NAME="${VM_NAME// /}"
        fi
    fi
    [[ -z "${VM_NAME}" ]] && VM_NAME="vm-${VMID}"

    # Step 4: Target Disk Storage
    if (( CLI_STORAGE_SET == 0 && AUTO_YES == 0 )); then
        local -a st_items=()
        local st
        for st in "${IMAGE_STORAGES[@]}"; do
            st_items+=("${st}" "$(printf '%-10s | %10s free' "${STORAGE_TYPE["${st}"]:-storage}" "${STORAGE_AVAIL_FMT["${st}"]:-N/A}")")
        done
        st_items+=("CUSTOM" "Enter target storage ID manually...")

        local schoice
        schoice=$(tui_menu "Step 4/7: Select Target VM Disk Storage" \
            "Select an active Proxmox VM-disk storage (content: images):" \
            "${st_items[@]}") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }

        if [[ "${schoice}" == "CUSTOM" ]]; then
            TARGET_STORAGE=$(tui_inputbox "Custom Target Storage" \
                "Enter Proxmox storage ID (e.g., local-lvm, local-zfs, DATA-PROD):" \
                "local-lvm") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }
        else
            TARGET_STORAGE="${schoice}"
        fi
    fi
    [[ -z "${TARGET_STORAGE}" ]] && TARGET_STORAGE="${IMAGE_STORAGES[0]:-local-lvm}"
}

step_hardware_tuning() {
    if (( CLI_HW_SET == 0 && AUTO_YES == 0 )); then
        local preset
        if [[ "${PROFILE}" == "server" ]]; then
            preset=$(tui_menu "Step 5/7: Select Hardware & CPU Preset" \
                "Choose compute resources (CPU default: ${CPU_TYPE} | BIOS: ${BIOS_TYPE}):" \
                "SMALL"  "2 vCPU | 2048 MiB RAM | 20G Disk  (Microservice / Bastion / DNS)" \
                "MEDIUM" "4 vCPU | 4096 MiB RAM | 40G Disk  (Web / API / App Server)" \
                "LARGE"  "8 vCPU | 8192 MiB RAM | 80G Disk  (Database / Heavy Workload)" \
                "CUSTOM" "Customize vCPU, RAM, Disk, CPU Type (${CPU_TYPE}/host), & BIOS...") \
                || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }
        else
            preset=$(tui_menu "Step 5/7: Select Desktop Hardware Preset" \
                "Choose Desktop resources (CPU default: ${CPU_TYPE} | BIOS: ${BIOS_TYPE} | GPU: ${DISPLAY_TYPE}):" \
                "DESK_STD"  "4 vCPU | 4096 MiB RAM | 40G Disk  (Standard Linux Desktop / VDI)" \
                "DESK_PRO"  "6 vCPU | 8192 MiB RAM | 80G Disk  (Developer Workstation / Windows 11)" \
                "CUSTOM"    "Customize vCPU, RAM, Disk, CPU Type, BIOS, & Display...") \
                || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }
        fi

        case "${preset}" in
            SMALL)    CPU_CORES=2; MEMORY_MB=2048; DISK_SIZE="20G" ;;
            MEDIUM)   CPU_CORES=4; MEMORY_MB=4096; DISK_SIZE="40G" ;;
            LARGE)    CPU_CORES=8; MEMORY_MB=8192; DISK_SIZE="80G" ;;
            DESK_STD) CPU_CORES=4; MEMORY_MB=4096; DISK_SIZE="40G" ;;
            DESK_PRO) CPU_CORES=6; MEMORY_MB=8192; DISK_SIZE="80G" ;;
            CUSTOM)
                CPU_CORES=$(tui_inputbox "vCPU Cores" "Number of vCPU cores:" "${CPU_CORES}") || exit 0
                MEMORY_MB=$(tui_inputbox "Memory (MiB)" "RAM allocation in MiB (e.g., 2048, 4096, 8192):" "${MEMORY_MB}") || exit 0
                DISK_SIZE=$(tui_inputbox "OS Disk Size" "OS disk size (e.g., 20G, 50G, 100G):" "${DISK_SIZE}") || exit 0
                if (( CLI_CPU_SET == 0 )); then
                    CPU_TYPE=$(tui_menu "CPU Type" "Select QEMU CPU model:" \
                        "x86-64-v2-AES" "Cluster-safe live migration + AES-NI (Recommended)" \
                        "host"          "Host CPU passthrough (Maximum single-node performance)") || exit 0
                fi
                if (( CLI_BIOS_SET == 0 )); then
                    BIOS_TYPE=$(tui_menu "Firmware / BIOS" "Select VM firmware:" \
                        "seabios" "SeaBIOS (Fast boot, classic Cloud-Init standard)" \
                        "ovmf"    "OVMF UEFI (Modern Desktop / GPT / Windows 11)") || exit 0
                fi
                ;;
        esac
    fi
    DISK_SIZE=$(normalize_disk_size "${DISK_SIZE}")
}

step_network_and_cloudinit() {
    # Step 6: Network Bridge, VLAN, IP
    if (( CLI_NET_SET == 0 && AUTO_YES == 0 )); then
        local -a br_items=()
        local br
        for br in "${BRIDGES[@]}"; do
            br_items+=("${br}" "Proxmox Linux Bridge")
        done
        br_items+=("CUSTOM" "Enter bridge name manually...")

        local bchoice
        bchoice=$(tui_menu "Step 6/7: Select Network Bridge" \
            "Choose the VirtIO NIC network bridge (multiqueue queues=${CPU_CORES}):" \
            "${br_items[@]}") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }
        if [[ "${bchoice}" == "CUSTOM" ]]; then
            NET_BRIDGE=$(tui_inputbox "Custom Bridge" "Enter bridge name (e.g., vmbr0):" "vmbr0") || exit 0
        else
            NET_BRIDGE="${bchoice}"
        fi

        while true; do
            NET_VLAN=$(tui_inputbox "VLAN Tag (Optional)" \
                "Enter VLAN tag (1-4094), or leave blank for untagged traffic:" \
                "${NET_VLAN}") || exit 0
            NET_VLAN="${NET_VLAN// /}"
            if [[ -z "${NET_VLAN}" ]]; then
                break
            elif [[ "${NET_VLAN}" =~ ^[0-9]+$ ]] && (( 10#${NET_VLAN} >= 1 && 10#${NET_VLAN} <= 4094 )); then
                break
            else
                tui_msgbox "Invalid VLAN Tag" "VLAN tag must be an integer between 1 and 4094 (or blank)."
            fi
        done

        if [[ "${PROFILE}" != "desktop-iso" ]]; then
            while true; do
                IP_CONFIG=$(tui_inputbox "Cloud-Init IPv4 Configuration" \
                    "Enter 'dhcp' or static IPv4 WITH CIDR subnet mask (e.g., 192.0.2.50/24):" \
                    "${IP_CONFIG:-dhcp}") || exit 0
                IP_CONFIG="${IP_CONFIG// /}"
                [[ -z "${IP_CONFIG}" ]] && IP_CONFIG="dhcp"

                if [[ "${IP_CONFIG,,}" == "dhcp" ]]; then
                    IP_CONFIG="dhcp"
                    break
                elif validate_ipv4_cidr "${IP_CONFIG}"; then
                    break
                elif validate_ipv4 "${IP_CONFIG}"; then
                    if tui_yesno "Missing Subnet Mask (CIDR)" \
                        "Proxmox Cloud-Init requires a CIDR prefix mask (e.g., /24).\nYou entered '${IP_CONFIG}' without a subnet mask.\n\nUse '${IP_CONFIG}/24' instead? (Select No to enter a custom prefix)"; then
                        IP_CONFIG="${IP_CONFIG}/24"
                        break
                    fi
                else
                    tui_msgbox "Invalid IPv4 / CIDR Format" \
                        "Invalid value: '${IP_CONFIG}'\n\nEnter 'dhcp' or a valid IPv4/CIDR address such as:\n  192.0.2.50/24"
                fi
            done

            if [[ "${IP_CONFIG,,}" != "dhcp" ]]; then
                while true; do
                    IP_GATEWAY=$(tui_inputbox "IPv4 Default Gateway" \
                        "Enter default gateway IPv4 for ${IP_CONFIG} (without /prefix, e.g., 192.0.2.1):" \
                        "${IP_GATEWAY}") || exit 0
                    IP_GATEWAY="${IP_GATEWAY// /}"
                    if [[ -z "${IP_GATEWAY}" ]] || validate_ipv4 "${IP_GATEWAY}"; then
                        break
                    elif validate_ipv4_cidr "${IP_GATEWAY}"; then
                        IP_GATEWAY="${IP_GATEWAY%/*}"
                        break
                    else
                        tui_msgbox "Invalid Gateway IP" \
                            "Invalid IPv4 gateway: '${IP_GATEWAY}'\nEnter a bare IPv4 address (e.g., 192.0.2.1) or leave blank."
                    fi
                done
            fi

            DNS_SERVERS=$(tui_inputbox "DNS Nameservers (Optional)" \
                "Enter DNS servers separated by space/comma (e.g., 1.1.1.1 8.8.8.8), or blank for default:" \
                "1.1.1.1 8.8.8.8") || exit 0
        fi
    fi
    [[ -z "${NET_BRIDGE}" ]] && NET_BRIDGE="${BRIDGES[0]:-vmbr0}"

    # Pre-flight validation for CLI-supplied network arguments (fails fast before download/qm create!)
    if [[ -n "${NET_VLAN}" ]] && ! ( [[ "${NET_VLAN}" =~ ^[0-9]+$ ]] && (( 10#${NET_VLAN} >= 1 && 10#${NET_VLAN} <= 4094 )) ); then
        echo -e "${RED}[ERROR] Invalid --vlan '${NET_VLAN}': must be between 1 and 4094.${NC}" >&2
        exit 2
    fi
    if [[ "${PROFILE}" != "desktop-iso" && "${IP_CONFIG,,}" != "dhcp" ]]; then
        if ! validate_ipv4_cidr "${IP_CONFIG}"; then
            echo -e "${RED}[ERROR] Invalid --ip '${IP_CONFIG}': Proxmox Cloud-Init requires CIDR notation with subnet mask (e.g., ${IP_CONFIG}/24) or 'dhcp'.${NC}" >&2
            exit 2
        fi
        if [[ -n "${IP_GATEWAY}" ]]; then
            # Strip accidental /prefix if valid CIDR was passed to --gw
            if validate_ipv4_cidr "${IP_GATEWAY}"; then
                IP_GATEWAY="${IP_GATEWAY%/*}"
            elif ! validate_ipv4 "${IP_GATEWAY}"; then
                echo -e "${RED}[ERROR] Invalid --gw '${IP_GATEWAY}': must be a valid IPv4 address (e.g., 192.0.2.1).${NC}" >&2
                exit 2
            fi
        fi
    fi

    # Step 7: Cloud-Init Credentials & Post-Creation Action
    if [[ "${PROFILE}" != "desktop-iso" && "${CLI_CI_SET}" -eq 0 && "${AUTO_YES}" -eq 0 ]]; then
        CI_USER=$(tui_inputbox "Step 7a/7: Cloud-Init Admin User" \
            "Enter default sudo user created by Cloud-Init:" \
            "${CI_USER}") || exit 0
        CI_USER="${CI_USER// /}"
        [[ -z "${CI_USER}" ]] && CI_USER="ops"

        CI_PASSWORD=$(tui_passwordbox "Step 7b/7: Cloud-Init User Password" \
            "Enter password for '${CI_USER}' (hidden & never written to logs).\nLeave blank if using SSH key authentication only:") || exit 0

        local default_key=""
        if [[ -r "/root/.ssh/id_ed25519.pub" ]]; then
            default_key="/root/.ssh/id_ed25519.pub"
        elif [[ -r "/root/.ssh/id_rsa.pub" ]]; then
            default_key="/root/.ssh/id_rsa.pub"
        elif [[ -r "/root/.ssh/authorized_keys" ]]; then
            default_key="/root/.ssh/authorized_keys"
        fi
        CI_SSH_KEY_FILE=$(tui_inputbox "Step 7c/7: SSH Public Key (Optional)" \
            "Path to SSH public key file to inject into '${CI_USER}' (leave blank to skip):" \
            "${default_key}") || exit 0
        CI_SSH_KEY_FILE="${CI_SSH_KEY_FILE// /}"
    fi

    if (( CLI_ACTION_SET == 0 && DRY_RUN == 0 && AUTO_YES == 0 )); then
        local act
        if [[ "${PROFILE}" == "desktop-iso" ]]; then
            act=$(tui_menu "Post-Creation Action" \
                "Choose what to do after VM ${VMID} (${VM_NAME}) is provisioned:" \
                "START"   "Start VM immediately (boot into Desktop installer console)" \
                "STOPPED" "Keep VM stopped (review hardware before booting)" \
                "DRYRUN"  "Dry-Run Simulation — preview commands without creating VM") || exit 0
        else
            act=$(tui_menu "Post-Creation Action" \
                "Choose what to do after VM ${VMID} (${VM_NAME}) is provisioned:" \
                "START"    "Start VM immediately (triggers Cloud-Init first-boot setup)" \
                "STOPPED"  "Keep VM stopped (ready to start later)" \
                "TEMPLATE" "Convert to Proxmox Cloud-Init Template (fast 3-second future clones)" \
                "DRYRUN"   "Dry-Run Simulation — preview commands without creating VM") || exit 0
        fi
        case "${act}" in
            START)    START_AFTER=1; CONVERT_TEMPLATE=0 ;;
            STOPPED)  START_AFTER=0; CONVERT_TEMPLATE=0 ;;
            TEMPLATE) CONVERT_TEMPLATE=1; START_AFTER=0 ;;
            DRYRUN)   DRY_RUN=1 ;;
        esac
    fi
}

# ==============================================================================
# SNIPPET STORAGE RESOLUTION (Approved Policy: Auto-detect + 1-Click Enable)
# ==============================================================================
resolve_snippet_storage() {
    # Vendor snippets are used for Cloud-Init Desktop provisioning (and optional QGA bootstrap)
    if [[ "${PROFILE}" == "desktop-iso" ]]; then
        return 0
    fi
    if [[ "${PROFILE}" == "server" && "${INSTALL_QGA_SNIPPET}" -eq 0 ]]; then
        return 0
    fi

    if (( ${#SNIPPET_STORAGES[@]} > 0 )); then
        SNIPPET_STORAGE="${SNIPPET_STORAGES[0]}"
        SNIPPET_DIR="${STORAGE_PATH["${SNIPPET_STORAGE}"]:-/var/lib/vz}/snippets"
        return 0
    fi

    # No snippets-enabled storage found -> offer 1-click prompt to enable on 'local'
    if [[ "${PROFILE}" == "desktop-cloudinit" ]]; then
        if (( DRY_RUN == 1 )); then
            SNIPPET_STORAGE="local"
            SNIPPET_DIR="/var/lib/vz/snippets"
            return 0
        fi
        if (( AUTO_YES == 0 )) && [[ "${TUI_BIN}" != "none" ]]; then
            if tui_yesno "Enable Snippets on 'local' Storage?" \
                "Cloud-Init Desktop provisioning requires a Proxmox 'snippets'-enabled storage to install ${DESKTOP_ENV^^} & spice-vdagent automatically.\n\nNo storage currently has 'snippets' enabled.\nEnable 'snippets' content on 'local' storage now?"; then
                local cur_content
                cur_content=$(awk '
                    /^dir:[[:space:]]+local$/ { in_local=1; next }
                    /^[a-z]+:/ { in_local=0 }
                    in_local && /^[[:space:]]+content[[:space:]]+/ { print $2; exit }
                ' "${PVE_STORAGE_CFG:-/etc/pve/storage.cfg}" 2>/dev/null || echo "iso,vztmpl,backup")
                if pvesm set local --content "${cur_content},snippets" 2>/dev/null; then
                    SNIPPET_STORAGE="local"
                    SNIPPET_DIR="/var/lib/vz/snippets"
                    mkdir -p "${SNIPPET_DIR}"
                    return 0
                fi
            fi
        fi
        log_msg "${YELLOW}[WARN] No snippets storage available; Desktop VM hardware will be created with standard Cloud-Init only.${NC}"
    fi
    SNIPPET_STORAGE=""
    SNIPPET_DIR=""
    return 0
}

generate_vendor_snippet() {
    local snippet_name="oktanetflow-ci-${VMID}.yaml"
    local snippet_path="${SNIPPET_DIR}/${snippet_name}"

    if [[ -z "${SNIPPET_STORAGE}" || -z "${SNIPPET_DIR}" ]]; then
        echo ""
        return 0
    fi

    if (( DRY_RUN == 1 )); then
        echo "${SNIPPET_STORAGE}:snippets/${snippet_name}"
        return 0
    fi

    mkdir -p "${SNIPPET_DIR}"

    if [[ "${OS_FAMILY}" == "deb" ]]; then
        local -a pkgs=("qemu-guest-agent")
        local -a runcmds=("systemctl enable --now qemu-guest-agent")

        if [[ "${PROFILE}" == "desktop-cloudinit" ]]; then
            pkgs+=("spice-vdagent")
            runcmds+=("systemctl enable --now spice-vdagentd || true")
            case "${DESKTOP_ENV}" in
                xfce)
                    pkgs+=("xfce4" "xfce4-goodies" "lightdm" "dbus-x11")
                    runcmds+=("systemctl set-default graphical.target" "systemctl enable lightdm || true")
                    ;;
                gnome)
                    if [[ "${OS_KEY}" == ubuntu* ]]; then
                        pkgs+=("ubuntu-desktop-minimal" "gdm3")
                    else
                        pkgs+=("task-gnome-desktop" "gdm3")
                    fi
                    runcmds+=("systemctl set-default graphical.target")
                    ;;
                kde)
                    pkgs+=("kde-plasma-desktop" "sddm")
                    runcmds+=("systemctl set-default graphical.target")
                    ;;
            esac
            if (( ENABLE_XRDP == 1 )); then
                pkgs+=("xrdp")
                runcmds+=(
                    "usermod -aG ssl-cert xrdp || true"
                    "if [ '${DESKTOP_ENV}' = 'xfce' ]; then printf 'xfce4-session\\n' > /etc/skel/.xsession; [ -d '/home/${CI_USER}' ] && printf 'xfce4-session\\n' > '/home/${CI_USER}/.xsession' && chown '${CI_USER}:${CI_USER}' '/home/${CI_USER}/.xsession'; fi"
                    "systemctl enable --now xrdp"
                )
            fi
        fi

        {
            echo "#cloud-config"
            echo "# Generated by Oktanetflow pve-vm-creator-tui.sh | Copyright © 2026 Oktanetflow"
            echo "package_update: true"
            echo "packages:"
            local p
            for p in "${pkgs[@]}"; do
                echo "  - ${p}"
            done
            echo "runcmd:"
            local c
            for c in "${runcmds[@]}"; do
                echo "  - [ sh, -c, \"${c}\" ]"
            done
        } > "${snippet_path}"
    else
        # RHEL / AlmaLinux / Rocky / CentOS Stream (dnf)
        local -a pkgs=("qemu-guest-agent")
        local -a runcmds=("systemctl enable --now qemu-guest-agent")

        if [[ "${PROFILE}" == "desktop-cloudinit" ]]; then
            pkgs+=("spice-vdagent")
            case "${DESKTOP_ENV}" in
                xfce)
                    runcmds+=(
                        "dnf install -y epel-release || true"
                        "dnf groupinstall -y 'Xfce' && dnf install -y lightdm"
                        "systemctl set-default graphical.target"
                        "systemctl enable lightdm"
                    )
                    ;;
                gnome)
                    runcmds+=(
                        "dnf groupinstall -y 'Server with GUI'"
                        "systemctl set-default graphical.target"
                    )
                    ;;
                kde)
                    runcmds+=(
                        "dnf install -y epel-release || true"
                        "dnf groupinstall -y 'KDE Plasma Workspaces'"
                        "systemctl set-default graphical.target"
                    )
                    ;;
            esac
            if (( ENABLE_XRDP == 1 )); then
                runcmds+=(
                    "dnf install -y epel-release || true"
                    "dnf install -y xrdp"
                    "systemctl enable --now xrdp"
                    "firewall-cmd --permanent --add-port=3389/tcp && firewall-cmd --reload || true"
                )
            fi
            runcmds+=("systemctl enable --now spice-vdagentd || true")
        fi

        {
            echo "#cloud-config"
            echo "# Generated by Oktanetflow pve-vm-creator-tui.sh | Copyright © 2026 Oktanetflow"
            echo "packages:"
            local p
            for p in "${pkgs[@]}"; do
                echo "  - ${p}"
            done
            echo "runcmd:"
            local c
            for c in "${runcmds[@]}"; do
                echo "  - [ sh, -c, \"${c}\" ]"
            done
        } > "${snippet_path}"
    fi

    echo "${SNIPPET_STORAGE}:snippets/${snippet_name}"
}

# ==============================================================================
# CACHED CLOUD IMAGE DOWNLOADER (URL Validation, Disk-Space Pre-Flight & Fallback)
# ==============================================================================
get_dir_free_bytes() {
    local check_dir="$1"
    while [[ ! -d "${check_dir}" && "${check_dir}" != "/" && -n "${check_dir}" ]]; do
        check_dir="${check_dir%/*}"
        [[ -z "${check_dir}" ]] && check_dir="/"
    done
    df -PB1 "${check_dir}" 2>/dev/null | awk 'NR==2 && $4 ~ /^[0-9]+$/ { print $4; exit }' || echo "0"
}

# Validate upstream HTTP 200 status and Content-Length via lightweight HEAD request
probe_remote_image() {
    local url="$1"
    REMOTE_IMAGE_BYTES=0
    local hdrs http_code clen

    hdrs=$(curl -sSLI --retry 2 --connect-timeout 10 --max-time 20 "${url}" 2>/dev/null || true)
    if [[ -z "${hdrs}" ]]; then
        return 1
    fi

    http_code=$(awk '/^HTTP\// { code = $2 } END { print code }' <<< "${hdrs}")
    clen=$(awk 'tolower($1) == "content-length:" { gsub(/\r/, "", $2); len = $2 } END { print len }' <<< "${hdrs}")

    if [[ "${http_code}" != "200" ]]; then
        log_msg "${RED}[ERROR] Upstream image URL returned HTTP ${http_code:-ERR}: ${url}${NC}"
        return 2
    fi

    [[ "${clen}" =~ ^[0-9]+$ ]] && REMOTE_IMAGE_BYTES="${clen}"
    return 0
}

# Ensure cache directory is writable and has enough free space (prevents curl exit 23 ENOSPC)
select_writable_cache_dir() {
    local required_bytes="$1"
    local margin_bytes=134217728 # 128 MiB safety headroom
    local needed=$(( required_bytes + margin_bytes ))

    local avail_primary
    avail_primary=$(get_dir_free_bytes "${IMAGE_CACHE_DIR}")
    if (( avail_primary >= needed )) && mkdir -p "${IMAGE_CACHE_DIR}" 2>/dev/null && [[ -w "${IMAGE_CACHE_DIR}" ]]; then
        return 0
    fi

    local req_fmt avail_fmt
    req_fmt=$(format_bytes "${needed}")
    avail_fmt=$(format_bytes "${avail_primary}")

    # If user explicitly passed --cache-dir and it's full, abort with exact diagnostics
    if (( CLI_CACHE_DIR_SET == 1 )); then
        log_msg "${RED}[ERROR] Insufficient disk space in --cache-dir '${IMAGE_CACHE_DIR}'!${NC}"
        log_msg "  Required : ${req_fmt} (Image: $(format_bytes "${required_bytes}") + 128 MiB headroom)"
        log_msg "  Available: ${avail_fmt}"
        return 1
    fi

    log_msg "${YELLOW}[WARN] Low disk space in default cache '${IMAGE_CACHE_DIR}' (Available: ${avail_fmt}, Needed: ${req_fmt}). Searching alternate Proxmox storage/tmp paths...${NC}"

    # Build candidate fallback paths: active Proxmox dir/nfs/cifs storages, /var/tmp, /tmp
    local -a candidates=()
    local sid spath
    for sid in "${!STORAGE_PATH[@]}"; do
        spath="${STORAGE_PATH["${sid}"]}"
        [[ -n "${spath}" && -d "${spath}" ]] && candidates+=("${spath}/template/cache")
    done
    candidates+=("/var/tmp/pve-cloud-cache" "/tmp/pve-cloud-cache")

    local best_dir="" best_avail=0 cand c_avail
    for cand in "${candidates[@]}"; do
        [[ "${cand}" == "${IMAGE_CACHE_DIR}" ]] && continue
        c_avail=$(get_dir_free_bytes "${cand}")
        if (( c_avail >= needed && c_avail > best_avail )); then
            if mkdir -p "${cand}" 2>/dev/null && [[ -w "${cand}" ]]; then
                best_dir="${cand}"
                best_avail="${c_avail}"
            fi
        fi
    done

    if [[ -n "${best_dir}" ]]; then
        IMAGE_CACHE_DIR="${best_dir}"
        if [[ "${best_dir}" == /tmp/* ]]; then
            CLEANUP_DOWNLOADED_IMAGE=1
        fi
        log_msg "${GREEN}[CACHE FALLBACK]${NC} Switched image cache to '${IMAGE_CACHE_DIR}' ($(format_bytes "${best_avail}") free$( (( CLEANUP_DOWNLOADED_IMAGE == 1 )) && echo '; auto-cleanup after import' ))."
        return 0
    fi

    log_msg "${RED}[ERROR] No writable directory on this node has enough free space to download the cloud image!${NC}"
    log_msg "  Image Size : $(format_bytes "${required_bytes}") | Required (with headroom): ${req_fmt}"
    log_msg "  Default Dir: ${IMAGE_CACHE_DIR} (Available: ${avail_fmt})"
    log_msg "  Fix Hint   : Free up space on '/' (check 'df -h /var/lib/vz') or pass '--cache-dir /path/with/space --no-cache'."
    return 1
}

prepare_cloud_image() {
    local t0="${SECONDS}"

    # Local file path directly provided via --image / custom-img
    if [[ "${OS_KEY}" == "custom-img" && "${OS_IMAGE_URL}" != http://* && "${OS_IMAGE_URL}" != https://* ]]; then
        if [[ ! -r "${OS_IMAGE_URL}" && "${DRY_RUN}" -eq 0 ]]; then
            log_msg "${RED}[ERROR] Local cloud image not found or unreadable: ${OS_IMAGE_URL}${NC}"
            return 1
        fi
        RESOLVED_IMAGE_PATH="${OS_IMAGE_URL}"
        IMAGE_CACHE_STATUS="LOCAL_PATH"
        T_IMAGE_S=$(( SECONDS - t0 ))
        return 0
    fi

    local fname
    if [[ "${OS_KEY}" == "custom-img" ]]; then
        fname="${OS_IMAGE_URL##*/}"
        [[ -z "${fname}" ]] && fname="custom-cloudimg-${VMID}.qcow2"
    else
        fname="${OS_CATALOG_FILE["${OS_KEY}"]}"
    fi

    RESOLVED_IMAGE_PATH="${IMAGE_CACHE_DIR}/${fname}"

    if (( DRY_RUN == 1 )); then
        if [[ -f "${RESOLVED_IMAGE_PATH}" ]]; then
            IMAGE_CACHE_STATUS="CACHE_HIT (Dry-Run)"
        else
            IMAGE_CACHE_STATUS="WOULD_DOWNLOAD (Dry-Run)"
        fi
        T_IMAGE_S=0
        return 0
    fi

    if [[ -f "${RESOLVED_IMAGE_PATH}" && "${SKIP_CACHE_REFRESH}" -eq 1 ]]; then
        IMAGE_CACHE_STATUS="OFFLINE_CACHE_HIT"
        log_msg "[$(date '+%H:%M:%S')] ${GREEN}[CACHE HIT]${NC} Using local cached image: ${RESOLVED_IMAGE_PATH}"
    elif [[ -f "${RESOLVED_IMAGE_PATH}" ]]; then
        log_msg "[$(date '+%H:%M:%S')] ${CYAN}[CACHE CHECK]${NC} Checking upstream updates (If-Modified-Since) for ${fname}..."
        local pre_mtime post_mtime
        pre_mtime=$(stat -c '%Y' "${RESOLVED_IMAGE_PATH}" 2>/dev/null || echo 0)
        if curl -fSL --retry 3 --connect-timeout 15 -z "${RESOLVED_IMAGE_PATH}" -o "${RESOLVED_IMAGE_PATH}" "${OS_IMAGE_URL}"; then
            post_mtime=$(stat -c '%Y' "${RESOLVED_IMAGE_PATH}" 2>/dev/null || echo 0)
            if [[ "${pre_mtime}" == "${post_mtime}" ]]; then
                IMAGE_CACHE_STATUS="CACHE_HIT (Up-to-date)"
                log_msg "[$(date '+%H:%M:%S')] ${GREEN}[CACHE HIT]${NC} Local image is already up-to-date."
            else
                IMAGE_CACHE_STATUS="CACHE_REFRESHED"
                log_msg "[$(date '+%H:%M:%S')] ${GREEN}[UPDATED]${NC} Refreshed cached image from upstream."
            fi
        else
            IMAGE_CACHE_STATUS="CACHE_FALLBACK"
            log_msg "[$(date '+%H:%M:%S')] ${YELLOW}[WARN] Upstream check failed; continuing with existing cached image.${NC}"
        fi
    else
        # Pre-flight URL validation & Content-Length probe before allocating disk space
        log_msg "[$(date '+%H:%M:%S')] ${CYAN}[PRE-FLIGHT]${NC} Validating image URL & checking free space..."
        local probe_rc=0
        probe_remote_image "${OS_IMAGE_URL}" || probe_rc=$?
        if (( probe_rc == 2 )); then
            return 1
        fi
        local est_bytes="${REMOTE_IMAGE_BYTES}"
        (( est_bytes <= 0 )) && est_bytes=1073741824 # 1 GiB conservative fallback if no Content-Length

        if ! select_writable_cache_dir "${est_bytes}"; then
            return 1
        fi

        # Recompute path in case select_writable_cache_dir switched to a fallback directory
        RESOLVED_IMAGE_PATH="${IMAGE_CACHE_DIR}/${fname}"
        if [[ -f "${RESOLVED_IMAGE_PATH}" ]]; then
            IMAGE_CACHE_STATUS="CACHE_HIT (Fallback Dir)"
            log_msg "[$(date '+%H:%M:%S')] ${GREEN}[CACHE HIT]${NC} Found existing cached image at ${RESOLVED_IMAGE_PATH}"
        else
            local tmp_dl="${RESOLVED_IMAGE_PATH}.part.$$"
            log_msg "[$(date '+%H:%M:%S')] ${CYAN}[DOWNLOAD]${NC} Fetching official cloud image ($(format_bytes "${est_bytes}")): ${OS_IMAGE_URL}"
            log_msg "  Cache Target : ${RESOLVED_IMAGE_PATH}"
            local curl_rc=0
            curl -fSL --retry 3 --connect-timeout 15 --progress-bar -o "${tmp_dl}" "${OS_IMAGE_URL}" || curl_rc=$?
            if (( curl_rc != 0 )); then
                rm -f "${tmp_dl}"
                if (( curl_rc == 23 )); then
                    log_msg "${RED}[ERROR] curl exit 23 (Write Error — Disk Full / Quota / Read-Only FS) writing to '${IMAGE_CACHE_DIR}'!${NC}"
                    log_msg "$(df -h "${IMAGE_CACHE_DIR}" 2>/dev/null || true)"
                    log_msg "${YELLOW}[HINT] Re-run with '--cache-dir <PATH_WITH_SPACE> --no-cache' or free space on '${IMAGE_CACHE_DIR}'.${NC}"
                else
                    log_msg "${RED}[ERROR] Failed to download cloud image (curl exit ${curl_rc}): ${OS_IMAGE_URL}${NC}"
                fi
                return 1
            fi
            mv -f "${tmp_dl}" "${RESOLVED_IMAGE_PATH}"
            DOWNLOADED_IN_THIS_RUN=1
            IMAGE_CACHE_STATUS="DOWNLOADED"
            log_msg "[$(date '+%H:%M:%S')] ${GREEN}[CACHED]${NC} Saved to ${RESOLVED_IMAGE_PATH}"
        fi
    fi

    # Optional integrity check with qemu-img if present
    if command -v qemu-img >/dev/null 2>&1; then
        if ! qemu-img info "${RESOLVED_IMAGE_PATH}" >/dev/null 2>&1; then
            log_msg "${RED}[ERROR] Image integrity check failed (qemu-img info): ${RESOLVED_IMAGE_PATH}${NC}"
            return 1
        fi
    fi

    T_IMAGE_S=$(( SECONDS - t0 ))
    return 0
}

# ==============================================================================
# PROVISIONING ENGINE (With Transactional Rollback & Redacted Command Logging)
# ==============================================================================
run_qm_cmd() {
    local -a cmd=("$@")
    local cmd_str="${cmd[*]}"
    if (( DRY_RUN == 1 )); then
        log_msg "  ${CYAN}[DRY-RUN]${NC} ${cmd_str}"
        return 0
    fi
    log_msg "  ${DIM}[EXEC]${NC} ${cmd_str}"
    "${cmd[@]}"
}

rollback_created_vm() {
    if (( VM_CREATED_BY_THIS_RUN == 1 && DRY_RUN == 0 )); then
        log_msg "${RED}[ROLLBACK] Provisioning failed mid-way. Cleaning up newly created VMID ${VMID}...${NC}"
        qm destroy "${VMID}" --purge >/dev/null 2>&1 || true
        VM_CREATED_BY_THIS_RUN=0
    fi
}

provision_vm() {
    local net_spec="virtio,bridge=${NET_BRIDGE},firewall=1,queues=${CPU_CORES}"
    [[ -n "${NET_VLAN}" ]] && net_spec+=",tag=${NET_VLAN}"

    local ostype_arg="l26"
    [[ "${PROFILE}" == "desktop-iso" ]] && ostype_arg="${ISO_OS_TYPE}"

    local vga_arg="${DISPLAY_TYPE}"
    local is_serial=0
    if [[ "${DISPLAY_TYPE}" == "serial0" ]]; then
        vga_arg="serial0"
        is_serial=1
    fi

    # 1. Create Base VM Shell (Production Q35 + VirtIO-SCSI-Single + Multiqueue NIC)
    local t_c0="${SECONDS}"
    local -a create_cmd=(
        qm create "${VMID}"
        --name "${VM_NAME}"
        --ostype "${ostype_arg}"
        --machine q35
        --bios "${BIOS_TYPE}"
        --cpu "${CPU_TYPE}"
        --sockets "${CPU_SOCKETS}"
        --cores "${CPU_CORES}"
        --memory "${MEMORY_MB}"
        --scsihw virtio-scsi-single
        --net0 "${net_spec}"
        --agent "enabled=1,fstrim_cloned_disks=1"
        --onboot "${ONBOOT}"
        --vga "${vga_arg}"
    )

    if (( is_serial == 1 )); then
        create_cmd+=(--serial0 socket)
    else
        create_cmd+=(--tablet 1)
    fi

    if (( ENABLE_AUDIO == 1 )); then
        create_cmd+=(--audio0 "device=ich9-intel-hda,driver=spice")
    fi

    log_msg "\n${BOLD}${YELLOW}--> Phase 1: Creating VM Hardware Definition (VMID ${VMID})${NC}"
    if ! run_qm_cmd "${create_cmd[@]}"; then
        log_msg "${RED}[ERROR] qm create failed for VMID ${VMID}.${NC}"
        return 1
    fi
    VM_CREATED_BY_THIS_RUN=1

    # Attach EFI disk for OVMF UEFI firmware
    if [[ "${BIOS_TYPE}" == "ovmf" ]]; then
        local pre_keys=0
        [[ "${ostype_arg}" == win* || "${ENABLE_TPM}" -eq 1 ]] && pre_keys=1
        if ! run_qm_cmd qm set "${VMID}" --efidisk0 "${TARGET_STORAGE}:1,efitype=4m,pre-enrolled-keys=${pre_keys}"; then
            rollback_created_vm; return 1
        fi
    fi

    # Attach vTPM 2.0 state disk if enabled
    if (( ENABLE_TPM == 1 )); then
        if ! run_qm_cmd qm set "${VMID}" --tpmstate0 "${TARGET_STORAGE}:1,version=v2.0"; then
            rollback_created_vm; return 1
        fi
    fi
    T_CREATE_S=$(( SECONDS - t_c0 ))

    # 2. Disk Provisioning (ISO blank disk OR Cloud-Init QCOW2 import + resize)
    local t_i0="${SECONDS}"
    if [[ "${PROFILE}" == "desktop-iso" ]]; then
        log_msg "\n${BOLD}${YELLOW}--> Phase 2: Allocating Disk (${DISK_SIZE}) & Attaching Desktop ISO${NC}"
        local disk_gb_num="${DISK_SIZE%[GMKT]}"
        if ! run_qm_cmd qm set "${VMID}" --scsi0 "${TARGET_STORAGE}:${disk_gb_num},iothread=1,discard=on,ssd=1"; then
            rollback_created_vm; return 1
        fi
        if [[ -n "${ISO_VOLUME}" ]]; then
            if ! run_qm_cmd qm set "${VMID}" --ide2 "${ISO_VOLUME},media=cdrom" --boot "order=ide2;scsi0"; then
                rollback_created_vm; return 1
            fi
        else
            if ! run_qm_cmd qm set "${VMID}" --boot "order=scsi0"; then
                rollback_created_vm; return 1
            fi
        fi
        T_IMPORT_S=$(( SECONDS - t_i0 ))
    else
        log_msg "\n${BOLD}${YELLOW}--> Phase 2: Importing Cloud Image & Resizing OS Disk (${DISK_SIZE})${NC}"
        if (( PVE_MAJOR >= 8 )); then
            # Proxmox VE 8+ fast atomic import-from (saves 1 Perl boot & unused0 attach step)
            if ! run_qm_cmd qm set "${VMID}" --scsi0 "${TARGET_STORAGE}:0,import-from=${RESOLVED_IMAGE_PATH},iothread=1,discard=on,ssd=1"; then
                rollback_created_vm; return 1
            fi
        else
            # Proxmox VE 7 fallback
            if ! run_qm_cmd qm importdisk "${VMID}" "${RESOLVED_IMAGE_PATH}" "${TARGET_STORAGE}"; then
                rollback_created_vm; return 1
            fi
            local unused_vol=""
            if (( DRY_RUN == 1 )); then
                unused_vol="${TARGET_STORAGE}:vm-${VMID}-disk-0"
            else
                unused_vol=$(qm config "${VMID}" 2>/dev/null | awk '/^unused0:/ { print $2; exit }')
            fi
            if ! run_qm_cmd qm set "${VMID}" --scsi0 "${unused_vol},iothread=1,discard=on,ssd=1"; then
                rollback_created_vm; return 1
            fi
        fi

        # Resize OS disk to requested production size
        if (( PVE_MAJOR >= 8 )); then
            if ! run_qm_cmd qm disk resize "${VMID}" scsi0 "${DISK_SIZE}"; then
                rollback_created_vm; return 1
            fi
        else
            if ! run_qm_cmd qm resize "${VMID}" scsi0 "${DISK_SIZE}"; then
                rollback_created_vm; return 1
            fi
        fi
        T_IMPORT_S=$(( SECONDS - t_i0 ))

        # 3. Cloud-Init Configuration + Vendor Snippet
        local t_cf0="${SECONDS}"
        log_msg "\n${BOLD}${YELLOW}--> Phase 3: Configuring Cloud-Init, Networking & Guest Bootstrap${NC}"
        local ipconfig_val="ip=dhcp"
        if [[ "${IP_CONFIG,,}" != "dhcp" ]]; then
            ipconfig_val="ip=${IP_CONFIG}"
            [[ -n "${IP_GATEWAY}" ]] && ipconfig_val+=",gw=${IP_GATEWAY}"
        fi

        local -a ci_cmd=(
            qm set "${VMID}"
            --ide2 "${TARGET_STORAGE}:cloudinit"
            --boot "order=scsi0"
            --ciuser "${CI_USER}"
            --ipconfig0 "${ipconfig_val}"
        )

        [[ -n "${CI_PASSWORD}" ]] && ci_cmd+=(--cipassword "${CI_PASSWORD}")

        if [[ -n "${CI_SSH_KEY_FILE}" ]]; then
            if [[ -r "${CI_SSH_KEY_FILE}" || "${DRY_RUN}" -eq 1 ]]; then
                ci_cmd+=(--sshkeys "${CI_SSH_KEY_FILE}")
            else
                log_msg "${YELLOW}[WARN] SSH key file not found/readable: ${CI_SSH_KEY_FILE} (skipping).${NC}"
            fi
        fi

        if [[ -n "${DNS_SERVERS}" ]]; then
            ci_cmd+=(--nameserver "${DNS_SERVERS//,/ }")
        fi

        # Attach Proxmox vendor snippet (keeps Proxmox UI ciuser/sshkeys/ipconfig 100% intact!)
        local vendor_ref=""
        vendor_ref=$(generate_vendor_snippet)
        if [[ -n "${vendor_ref}" ]]; then
            ci_cmd+=(--cicustom "vendor=${vendor_ref}")
            log_msg "  ${GREEN}[SNIPPET]${NC} Attached Cloud-Init vendor snippet: ${vendor_ref}"
        fi

        if ! run_qm_cmd "${ci_cmd[@]}"; then
            rollback_created_vm; return 1
        fi
        T_CONFIG_S=$(( SECONDS - t_cf0 ))
    fi

    # 4. Post-Provisioning Action (Template or Start)
    if (( CONVERT_TEMPLATE == 1 )); then
        log_msg "\n${BOLD}${YELLOW}--> Phase 4: Converting VMID ${VMID} into Proxmox Template${NC}"
        if ! run_qm_cmd qm template "${VMID}"; then
            return 1
        fi
    elif (( START_AFTER == 1 )); then
        log_msg "\n${BOLD}${YELLOW}--> Phase 4: Starting VMID ${VMID} (${VM_NAME})${NC}"
        if ! run_qm_cmd qm start "${VMID}"; then
            return 1
        fi
    fi

    return 0
}

# ==============================================================================
# FINAL CONFIRMATION
# ==============================================================================
confirm_execution() {
    if (( AUTO_YES == 1 )); then
        return 0
    fi

    local action_lbl="Keep Stopped"
    (( CONVERT_TEMPLATE == 1 )) && action_lbl="Convert to Cloud-Init Template"
    (( START_AFTER == 1 )) && action_lbl="Start VM Immediately"

    local mode_lbl
    mode_lbl=$( (( DRY_RUN == 1 )) && echo "DRY-RUN (Preview Only)" || echo "LIVE PROVISIONING" )

    local extra_lines=""
    if [[ "${PROFILE}" == "desktop-cloudinit" ]]; then
        extra_lines=$(printf '\nDesktop Env    : %s (XRDP: %s | Snippets: %s)' \
            "${DESKTOP_ENV^^}" "$( (( ENABLE_XRDP == 1 )) && echo 'Enabled' || echo 'Disabled' )" "${SNIPPET_STORAGE:-None}")
    elif [[ "${PROFILE}" == "desktop-iso" ]]; then
        extra_lines=$(printf '\nISO Image      : %s (TPM 2.0: %s)' \
            "${ISO_VOLUME:-None}" "$( (( ENABLE_TPM == 1 )) && echo 'Enabled' || echo 'Disabled' )")
    else
        extra_lines=$(printf '\nCloud-Init     : user=%s | ip=%s%s | ssh-key=%s' \
            "${CI_USER}" "${IP_CONFIG}" "${IP_GATEWAY:+ gw=${IP_GATEWAY}}" "${CI_SSH_KEY_FILE:-None}")
    fi

    local summary
    summary=$(printf '%s\n' \
        "Mode           : ${mode_lbl}" \
        "Profile        : ${PROFILE}" \
        "OS / Source    : ${OS_LABEL}" \
        "VMID / Name    : ${VMID} / ${VM_NAME}" \
        "Target Storage : ${TARGET_STORAGE}" \
        "Compute        : ${CPU_CORES} vCPU (${CPU_TYPE}) | ${MEMORY_MB} MiB RAM | ${DISK_SIZE} Disk" \
        "Firmware / GPU : ${BIOS_TYPE^^} | Display: ${DISPLAY_TYPE}" \
        "Network        : ${NET_BRIDGE}${NET_VLAN:+ (VLAN ${NET_VLAN})} | multiqueue=${CPU_CORES}${extra_lines}" \
        "Post-Action    : ${action_lbl}" \
        "" \
        "Proceed with VM creation?")

    if ! tui_yesno "Confirm Proxmox VM Creation" "${summary}"; then
        echo -e "${YELLOW}[ABORT] VM creation cancelled at confirmation screen.${NC}"
        exit 0
    fi
}

# ==============================================================================
# MAIN ENTRYPOINT
# ==============================================================================
main() {
    parse_args "$@"

    if [[ "${EUID}" -ne 0 && "${DRY_RUN}" -eq 0 && "${PVE_CREATOR_ALLOW_NONROOT:-0}" -ne 1 ]]; then
        echo -e "${RED}[ERROR] This Proxmox VM creator must be executed as root.${NC}" >&2
        exit 1
    fi

    if (( DRY_RUN == 0 )); then
        local cmd
        for cmd in qm pvesm curl; do
            if ! command -v "${cmd}" >/dev/null 2>&1; then
                echo -e "${RED}[ERROR] Required command not found: ${cmd}${NC}" >&2
                exit 127
            fi
        done
    fi

    init_logging
    detect_tui

    if [[ "${TUI_BIN}" == "none" && ( "${CLI_OS_SET}" -eq 0 || "${AUTO_YES}" -eq 0 ) ]]; then
        echo -e "${RED}[ERROR] No interactive TTY (/dev/tty) available for TUI mode.${NC}" >&2
        echo "Hint: Run interactively, or pass --profile, --os, --vmid, --name, --storage, and --yes." >&2
        exit 1
    fi

    # Single-pass discovery (storages, bridges, free VMIDs, PVE version)
    discover_proxmox_resources

    # Wizard / CLI parameter resolution
    step_select_profile_and_os
    step_identity_and_storage
    step_hardware_tuning
    step_network_and_cloudinit
    resolve_snippet_storage
    confirm_execution

    [[ -t 1 ]] && clear || true
    print_banner
    log_msg "Start Time      : $(date '+%Y-%m-%d %H:%M:%S %Z')"
    log_msg "Proxmox Node    : $(hostname -f 2>/dev/null || hostname) (PVE ${PVE_MAJOR}.x)"
    log_msg "Execution Mode  : $( (( DRY_RUN == 1 )) && echo 'DRY-RUN (No Changes)' || echo 'LIVE PROVISIONING' )"
    log_msg "Profile / OS    : ${PROFILE} | ${OS_LABEL}"
    log_msg "VMID / Name     : ${VMID} / ${VM_NAME}"
    log_msg "Target Storage  : ${TARGET_STORAGE} | Compute: ${CPU_CORES}vCPU / ${MEMORY_MB}MiB / ${DISK_SIZE}"
    log_msg "Firmware / CPU  : ${BIOS_TYPE} | ${CPU_TYPE} | Display: ${DISPLAY_TYPE}"
    [[ -n "${LOG_FILE}" ]] && log_msg "Audit Log       : ${LOG_FILE}"

    local total_start="${SECONDS}"

    # Prepare cached cloud image if Cloud-Init mode
    if [[ "${PROFILE}" != "desktop-iso" ]]; then
        log_msg "\n${BOLD}${YELLOW}--> Phase 0: Preparing Production Cloud Image Cache${NC}"
        if ! prepare_cloud_image; then
            print_footer "VM provisioning aborted during image preparation."
            exit 1
        fi
    fi

    if ! provision_vm; then
        if (( CLEANUP_DOWNLOADED_IMAGE == 1 && DOWNLOADED_IN_THIS_RUN == 1 )) && [[ -n "${RESOLVED_IMAGE_PATH:-}" ]]; then
            rm -f "${RESOLVED_IMAGE_PATH}" 2>/dev/null || true
        fi
        print_footer "VM provisioning failed (rollback executed if applicable)."
        exit 1
    fi

    if (( CLEANUP_DOWNLOADED_IMAGE == 1 && DOWNLOADED_IN_THIS_RUN == 1 )) && [[ -n "${RESOLVED_IMAGE_PATH:-}" ]]; then
        rm -f "${RESOLVED_IMAGE_PATH}" 2>/dev/null || true
        log_msg "${DIM}[CLEANUP] Removed temporary downloaded image (${RESOLVED_IMAGE_PATH}) to preserve host disk space.${NC}"
    fi

    local total_elapsed=$(( SECONDS - total_start ))

    # Performance & Provisioning Summary Report
    log_msg ""
    log_msg "${BOLD}${BLUE}============================================================================${NC}"
    log_msg "${BOLD}${CYAN}  VM PROVISIONING PERFORMANCE & SUMMARY REPORT${NC}"
    log_msg "${BOLD}${BLUE}============================================================================${NC}"
    log_msg "$(printf '%-22s | %s' "VMID / Name" "${VMID} / ${VM_NAME}")"
    log_msg "$(printf '%-22s | %s' "Profile / OS" "${PROFILE} (${OS_LABEL})")"
    log_msg "$(printf '%-22s | %s' "Image Cache Status" "${IMAGE_CACHE_STATUS} (${T_IMAGE_S}s)")"
    log_msg "$(printf '%-22s | %s' "Discovery / Create" "${T_DISCOVER_S}s / ${T_CREATE_S}s")"
    log_msg "$(printf '%-22s | %s' "Disk Import+Resize" "${T_IMPORT_S}s")"
    log_msg "$(printf '%-22s | %s' "Cloud-Init Config" "${T_CONFIG_S}s")"
    log_msg "$(printf '%-22s | %s' "Total Elapsed" "$(format_duration "${total_elapsed}")")"
    log_msg "----------------------------------------------------------------------------"
    if [[ "${PROFILE}" == "desktop-cloudinit" ]]; then
        log_msg "${CYAN}[INFO] First boot installs ${DESKTOP_ENV^^} + spice-vdagent$( (( ENABLE_XRDP == 1 )) && echo ' + XRDP (:3389)' ) via Cloud-Init (allow 2-5 min).${NC}"
    fi
    [[ -n "${LOG_FILE}" ]] && log_msg "Audit Log Saved : ${LOG_FILE}"

    print_footer "VM ${VMID} (${VM_NAME}) provisioned successfully."
    exit 0
}

main "$@"
