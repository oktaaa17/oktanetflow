#!/usr/bin/env bash
# ==============================================================================
# Script Name   : pve-backup-tui.sh
# Version       : 2.0.0
# Purpose       : High-performance TUI Sequential Backup for Proxmox VE
#                 with Storage & VMID selection, ZSTD Multi-Threading,
#                 I/O Throttling, Shared Queue Lock (flock), & Perf Telemetry
# Author        : Dimas Oktavian Ramadhan (Oktanetflow)
# Copyright     : Copyright © 2026 Oktanetflow
# Website       : https://oktanetflow.vercel.app/
# Execution     : bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/pve-backup-tui.sh | tr -d '\r')
# ==============================================================================

set -uo pipefail

# Keep numeric formatting and sorting deterministic while preserving UTF-8 symbols (©)
export LC_NUMERIC=C
export LC_COLLATE=C

# Require Bash 4+ for associative arrays
if (( BASH_VERSINFO[0] < 4 )); then
    echo "[ERROR] Bash 4.0+ is required (detected: ${BASH_VERSION})." >&2
    exit 1
fi

# ==============================================================================
# CONSTANTS & BRANDING
# ==============================================================================
readonly SCRIPT_NAME="pve-backup-tui.sh"
readonly SCRIPT_VERSION="2.0.0"
readonly WATERMARK_LINE="Oktanetflow | Copyright © 2026 Oktanetflow"
readonly BRAND_HEADER="${WATERMARK_LINE}\nDocs & Lab: https://oktanetflow.vercel.app/"
readonly TUI_BACKTITLE="Oktanetflow Proxmox VE Sequential Backup TUI v${SCRIPT_VERSION} | Copyright © 2026 Oktanetflow | https://oktanetflow.vercel.app/"

# Default Configuration (Matches Production Sequential Backup Policy)
STORAGE="${STORAGE:-BC-Prod}"
MODE="${MODE:-snapshot}"
COMPRESS="${COMPRESS:-zstd}"
ZSTD_THREADS="${ZSTD_THREADS:-0}"         # 0 = Proxmox auto (half of available CPU cores)
IONICE_LEVEL="${IONICE_LEVEL:-7}"         # 7 = lowest best-effort, 8 = idle class
BWLIMIT_MIB="${BWLIMIT_MIB:-0}"           # 0 = unlimited (converted to KiB/s for vzdump)
NOTES_TEMPLATE="${NOTES_TEMPLATE:-{{guestname}}}"
QUIET="${QUIET:-1}"
LOCK_FILE="${PVE_QUEUE_LOCK:-/run/pve-backup-restore.lock}"
LOCK_TIMEOUT="${PVE_QUEUE_TIMEOUT:-14400}" # 4 Hours (shared with pve-queue.sh & pve-restore-tui.sh)

DRY_RUN=0
AUTO_YES=0
CLI_STORAGE_SET=0
CLI_VMIDS_SET=0
CLI_PROFILE_SET=0
CLI_VMIDS=""
LOG_FILE=""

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
TUI_H=20
TUI_W=76
TUI_LIST_H=11
DISCOVER_ELAPSED=0

declare -a GUEST_IDS=()           # Sorted numeric VMIDs discovered on this node
declare -A GUEST_TYPE=()          # vmid -> QEMU | LXC
declare -A GUEST_NAME=()          # vmid -> guest name
declare -A GUEST_STATUS=()        # vmid -> running | stopped
declare -A GUEST_DISK=()          # vmid -> disk info string

declare -A STORAGE_TYPE=()        # storage -> dir|nfs|cifs|pbs|...
declare -A STORAGE_AVAIL_FMT=()   # storage -> human-readable free space
declare -A STORAGE_DUMP_DIR=()    # storage -> local/mounted dump directory (if any)

declare -a TARGET_VMIDS=()
declare -a PERF_ROWS=()

# ==============================================================================
# HELP & CLI ARGUMENT PARSING
# ==============================================================================
show_help() {
    cat <<EOF
${WATERMARK_LINE}
Website: https://oktanetflow.vercel.app/

Usage:
  bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/${SCRIPT_NAME} | tr -d '\r')
  ./${SCRIPT_NAME} [OPTIONS] [VMID ...]

Options:
  -s, --storage <NAME>       Target Proxmox backup storage (default: BC-Prod)
      --vmids <ID,ID,...>    Comma-separated VMIDs (or 'ALL'; also accepts positional VMIDs)
  -m, --mode <MODE>          Backup mode: snapshot | suspend | stop (default: snapshot)
  -c, --compress <ALGO>      Compression: zstd | lzo | gzip | 0 (default: zstd)
      --zstd-threads <N>     ZSTD worker threads (0 = auto half-cores, default: 0)
      --ionice <0-8>         I/O priority (7 = lowest best-effort, 8 = idle, default: 7)
      --bwlimit <MiB/s>      I/O bandwidth limit in MiB/s (0 = unlimited)
      --notes <TEMPLATE>     vzdump notes template (default: '{{guestname}}')
      --lock-timeout <SEC>   Queue lock timeout in seconds (default: 14400)
      --verbose              Disable vzdump --quiet 1 output suppression
      --dry-run              Simulate backup commands without modifying anything
      --yes                  Skip final confirmation (requires storage & VMIDs)
  -h, --help                 Show this help message
EOF
}

parse_args() {
    local -a pos_vmids=()
    while [[ $# -gt 0 ]]; do
        case "$1" in
            -s|--storage)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                STORAGE="$2"
                CLI_STORAGE_SET=1
                shift 2
                ;;
            --vmids)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                CLI_VMIDS="$2"
                CLI_VMIDS_SET=1
                shift 2
                ;;
            -m|--mode)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                if [[ ! "$2" =~ ^(snapshot|suspend|stop)$ ]]; then
                    echo "[ERROR] --mode must be snapshot, suspend, or stop." >&2
                    exit 2
                fi
                MODE="$2"
                CLI_PROFILE_SET=1
                shift 2
                ;;
            -c|--compress)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                if [[ ! "$2" =~ ^(zstd|lzo|gzip|0|1)$ ]]; then
                    echo "[ERROR] --compress must be zstd, lzo, gzip, 0, or 1." >&2
                    exit 2
                fi
                COMPRESS="$2"
                CLI_PROFILE_SET=1
                shift 2
                ;;
            --zstd-threads)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                if ! [[ "$2" =~ ^[0-9]+$ ]]; then
                    echo "[ERROR] --zstd-threads must be a non-negative integer." >&2
                    exit 2
                fi
                ZSTD_THREADS="$2"
                CLI_PROFILE_SET=1
                shift 2
                ;;
            --ionice)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                if ! [[ "$2" =~ ^[0-8]$ ]]; then
                    echo "[ERROR] --ionice must be between 0 and 8." >&2
                    exit 2
                fi
                IONICE_LEVEL="$2"
                CLI_PROFILE_SET=1
                shift 2
                ;;
            --bwlimit)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                if ! [[ "$2" =~ ^[0-9]+$ ]]; then
                    echo "[ERROR] --bwlimit must be a non-negative integer (MiB/s)." >&2
                    exit 2
                fi
                BWLIMIT_MIB="$2"
                CLI_PROFILE_SET=1
                shift 2
                ;;
            --notes)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                NOTES_TEMPLATE="$2"
                shift 2
                ;;
            --lock-timeout)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                if ! [[ "$2" =~ ^[0-9]+$ ]]; then
                    echo "[ERROR] --lock-timeout must be an integer (seconds)." >&2
                    exit 2
                fi
                LOCK_TIMEOUT="$2"
                shift 2
                ;;
            --verbose)
                QUIET=0
                shift
                ;;
            --dry-run)
                DRY_RUN=1
                shift
                ;;
            --yes)
                AUTO_YES=1
                shift
                ;;
            -h|--help)
                show_help
                exit 0
                ;;
            -*)
                echo "[ERROR] Unknown option: $1 (use --help)" >&2
                exit 2
                ;;
            *)
                # Backward-compatible positional VMID arguments (e.g. ./pve-backup-tui.sh 101 103 104)
                if [[ "$1" =~ ^[0-9]+$ ]]; then
                    pos_vmids+=("$1")
                else
                    echo "[ERROR] Invalid VMID argument: $1" >&2
                    exit 2
                fi
                shift
                ;;
        esac
    done

    if (( ${#pos_vmids[@]} > 0 )); then
        local joined
        joined=$(IFS=','; echo "${pos_vmids[*]}")
        CLI_VMIDS="${CLI_VMIDS:+${CLI_VMIDS},}${joined}"
        CLI_VMIDS_SET=1
    fi
}

# ==============================================================================
# LOGGING & FORMATTING HELPERS
# ==============================================================================
init_logging() {
    if [[ -w "/var/log" ]]; then
        LOG_FILE="/var/log/pve-backup-tui-$(date '+%Y%m%d-%H%M%S').log"
    elif [[ -w "/tmp" ]]; then
        LOG_FILE="/tmp/pve-backup-tui-$(date '+%Y%m%d-%H%M%S').log"
    else
        LOG_FILE=""
    fi
}

log_msg() {
    local msg="$1"
    printf '%b\n' "${msg}"
    if [[ -n "${LOG_FILE}" ]]; then
        printf '%b\n' "${msg}" | sed -E $'s/\x1B\\[[0-9;]*[mK]//g' >> "${LOG_FILE}" 2>/dev/null || true
    fi
}

print_banner() {
    echo -e "${BOLD}${BLUE}============================================================================${NC}"
    echo -e "${BOLD}${CYAN}        OKTANETFLOW PROXMOX VE SEQUENTIAL BACKUP (TUI / QUEUE-SAFE)         ${NC}"
    echo -e "${CYAN}${BRAND_HEADER}${NC}"
    echo -e "${BOLD}${BLUE}============================================================================${NC}"
}

print_footer() {
    local status_text="${1:-Sequential backup task completed.}"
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
    local h=$(( total_sec / 3600 ))
    local m=$(( (total_sec % 3600) / 60 ))
    local s=$(( total_sec % 60 ))
    if (( h > 0 )); then
        printf '%dh %02dm %02ds' "${h}" "${m}" "${s}"
    elif (( m > 0 )); then
        printf '%dm %02ds' "${m}" "${s}"
    else
        printf '%ds' "${s}"
    fi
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
    (( TUI_H < 18 )) && TUI_H=18
    (( TUI_H > 34 )) && TUI_H=34
    (( TUI_W < 72 )) && TUI_W=72
    (( TUI_W > 112 )) && TUI_W=112
    TUI_LIST_H=$(( TUI_H - 9 ))
    (( TUI_LIST_H < 6 )) && TUI_LIST_H=6
}

tui_msgbox() {
    local title="$1"
    local text="$2"
    if [[ "${TUI_BIN}" == "whiptail" || "${TUI_BIN}" == "dialog" ]]; then
        "${TUI_BIN}" --backtitle "${TUI_BACKTITLE}" --title "${title}" \
            --msgbox "${text}" 14 74 </dev/tty >/dev/tty 2>&1 || true
    else
        echo -e "\n${BOLD}${YELLOW}[${title}]${NC}\n${text}\n" >/dev/tty
        read -r -p "Press Enter to continue..." _ </dev/tty || true
    fi
}

tui_yesno() {
    local title="$1"
    local text="$2"
    if [[ "${TUI_BIN}" == "whiptail" || "${TUI_BIN}" == "dialog" ]]; then
        "${TUI_BIN}" --backtitle "${TUI_BACKTITLE}" --title "${title}" \
            --defaultno --yesno "${text}" "${TUI_H}" "${TUI_W}" </dev/tty >/dev/tty 2>&1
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
    local title="$1"
    local prompt="$2"
    local default_val="${3:-}"
    local result=""

    if [[ "${TUI_BIN}" == "whiptail" || "${TUI_BIN}" == "dialog" ]]; then
        result=$("${TUI_BIN}" --backtitle "${TUI_BACKTITLE}" --title "${title}" \
            --inputbox "${prompt}" 12 "${TUI_W}" "${default_val}" \
            3>&1 1>/dev/tty 2>&3 </dev/tty) || return 1
        printf '%s' "${result}"
        return 0
    else
        echo -e "\n${BOLD}${CYAN}=== ${title} ===${NC}\n${prompt}" >/dev/tty
        read -r -p "[default: ${default_val}]: " result </dev/tty || return 1
        printf '%s' "${result:-${default_val}}"
        return 0
    fi
}

tui_menu() {
    local title="$1"
    local prompt="$2"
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
            printf '  [%2d] %-16s %s\n' "${idx}" "${items[i]}" "${items[i+1]}" >/dev/tty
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

tui_checklist() {
    local title="$1"
    local prompt="$2"
    shift 2
    local -a items=("$@")
    local result=""

    if [[ "${TUI_BIN}" == "whiptail" || "${TUI_BIN}" == "dialog" ]]; then
        result=$("${TUI_BIN}" --backtitle "${TUI_BACKTITLE}" --title "${title}" \
            --separate-output --checklist "${prompt}" "${TUI_H}" "${TUI_W}" "${TUI_LIST_H}" \
            "${items[@]}" 3>&1 1>/dev/tty 2>&3 </dev/tty) || return 1
        printf '%s\n' "${result}"
        return 0
    else
        echo -e "\n${BOLD}${CYAN}=== ${title} ===${NC}\n${prompt}" >/dev/tty
        local idx=1 i
        local -a tags=()
        for (( i = 0; i < ${#items[@]}; i += 3 )); do
            printf '  [%2d] %-10s %-4s %s\n' "${idx}" "${items[i]}" "[${items[i+2]}]" "${items[i+1]}" >/dev/tty
            tags+=("${items[i]}")
            (( ++idx ))
        done
        local picks=""
        read -r -p "Enter comma-separated numbers, 'all', or 'q' to quit: " picks </dev/tty || return 1
        [[ "${picks,,}" == "q" ]] && return 1
        if [[ "${picks,,}" == "all" ]]; then
            printf '%s\n' "${tags[@]}"
            return 0
        fi
        local IFS=',' tok
        for tok in ${picks}; do
            tok="${tok// /}"
            if [[ "${tok}" =~ ^[0-9]+$ ]] && (( tok >= 1 && tok <= ${#tags[@]} )); then
                printf '%s\n' "${tags[tok-1]}"
            fi
        done
        return 0
    fi
}

# ==============================================================================
# PERFORMANCE-OPTIMIZED SINGLE-PASS PROXMOX DISCOVERY
# ==============================================================================

# Discover all QEMU VMs (1 `qm list` call) and LXC Containers (1 `pct list` call)
discover_proxmox_guests() {
    GUEST_IDS=()
    GUEST_TYPE=()
    GUEST_NAME=()
    GUEST_STATUS=()
    GUEST_DISK=()

    local t_start="${SECONDS}"
    local -a raw_ids=()

    if command -v qm >/dev/null 2>&1; then
        local vmid name status mem bootdisk pid
        while read -r vmid name status mem bootdisk pid; do
            [[ "${vmid}" =~ ^[0-9]+$ ]] || continue
            GUEST_TYPE["${vmid}"]="QEMU"
            GUEST_NAME["${vmid}"]="${name:-unnamed}"
            GUEST_STATUS["${vmid}"]="${status:-unknown}"
            GUEST_DISK["${vmid}"]="${bootdisk:-0} GB"
            raw_ids+=("${vmid}")
        done < <(qm list 2>/dev/null || true)
    fi

    if command -v pct >/dev/null 2>&1; then
        local line ctid cstat rest cname
        while IFS= read -r line; do
            [[ "${line}" =~ ^[[:space:]]*([0-9]+)[[:space:]]+([^[:space:]]+)(.*)$ ]] || continue
            ctid="${BASH_REMATCH[1]}"
            cstat="${BASH_REMATCH[2]}"
            rest="${BASH_REMATCH[3]}"
            # Last whitespace-delimited field in `pct list` is the container hostname
            cname=$(awk '{ print $NF }' <<< "${rest}")
            GUEST_TYPE["${ctid}"]="LXC"
            GUEST_NAME["${ctid}"]="${cname:-ct-${ctid}}"
            GUEST_STATUS["${ctid}"]="${cstat:-unknown}"
            GUEST_DISK["${ctid}"]="LXC"
            raw_ids+=("${ctid}")
        done < <(pct list 2>/dev/null || true)
    fi

    if (( ${#raw_ids[@]} > 0 )); then
        local id
        while IFS= read -r id; do
            [[ -n "${id}" ]] && GUEST_IDS+=("${id}")
        done < <(printf '%s\n' "${raw_ids[@]}" | sort -nu)
    fi

    DISCOVER_ELAPSED=$(( SECONDS - t_start ))
}

# Map backup-capable Proxmox storages via single `pvesm` + single `storage.cfg` awk pass
discover_backup_storages() {
    STORAGE_TYPE=()
    STORAGE_AVAIL_FMT=()
    STORAGE_DUMP_DIR=()

    if command -v pvesm >/dev/null 2>&1; then
        local sname stype sstatus stotal sused savail spct
        while read -r sname stype sstatus stotal sused savail spct; do
            [[ "${sname}" == "Name" || -z "${sname}" ]] && continue
            [[ "${sstatus}" != "active" ]] && continue
            STORAGE_TYPE["${sname}"]="${stype}"
            if [[ "${savail}" =~ ^[0-9]+$ ]]; then
                STORAGE_AVAIL_FMT["${sname}"]=$(format_bytes "$(( savail * 1024 ))")
            else
                STORAGE_AVAIL_FMT["${sname}"]="N/A"
            fi
        done < <(pvesm status -content backup 2>/dev/null || true)
    fi

    if [[ -r /etc/pve/storage.cfg ]]; then
        local sid spath
        while IFS=$'\t' read -r sid spath; do
            [[ -n "${sid}" && -n "${spath}" ]] || continue
            STORAGE_DUMP_DIR["${sid}"]="${spath%/}/dump"
        done < <(
            awk '
                /^[a-z]+:[[:space:]]+/ {
                    if (sid != "" && path != "") printf "%s\t%s\n", sid, path
                    sid = $2; path = ""
                }
                /^[[:space:]]+path[[:space:]]+/ { path = $2 }
                END { if (sid != "" && path != "") printf "%s\t%s\n", sid, path }
            ' /etc/pve/storage.cfg 2>/dev/null || true
        )
    fi
}

# ==============================================================================
# TUI STEP 1: BACKUP STORAGE SELECTION
# ==============================================================================
select_backup_storage() {
    if (( CLI_STORAGE_SET == 1 )); then
        return 0
    fi

    local -a menu_items=()
    local -A seen=()
    local sname

    # Put configured default storage at the top if active
    if [[ -n "${STORAGE_TYPE["${STORAGE}"]:-}" ]]; then
        menu_items+=("${STORAGE}" "$(printf '%-8s | %10s free (Default)' "${STORAGE_TYPE["${STORAGE}"]}" "${STORAGE_AVAIL_FMT["${STORAGE}"]}")")
        seen["${STORAGE}"]=1
    fi

    for sname in "${!STORAGE_TYPE[@]}"; do
        [[ -n "${seen["${sname}"]:-}" ]] && continue
        menu_items+=("${sname}" "$(printf '%-8s | %10s free' "${STORAGE_TYPE["${sname}"]}" "${STORAGE_AVAIL_FMT["${sname}"]}")")
        seen["${sname}"]=1
    done

    if [[ -z "${seen["${STORAGE}"]:-}" ]]; then
        menu_items=("${STORAGE}" "Configured Default Backup Storage" "${menu_items[@]}")
    fi
    menu_items+=("CUSTOM" "Enter custom Proxmox backup storage ID...")

    local choice
    choice=$(tui_menu "Step 1/3: Select Backup Storage" \
        "Choose the active Proxmox backup storage target (content: backup):" \
        "${menu_items[@]}") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }

    if [[ "${choice}" == "CUSTOM" ]]; then
        choice=$(tui_inputbox "Custom Backup Storage" \
            "Enter Proxmox backup storage name (e.g., BC-Prod, local, pbs-prod):" \
            "${STORAGE}") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }
    fi

    STORAGE="${choice// /}"
    if [[ -z "${STORAGE}" ]]; then
        tui_msgbox "Invalid Storage" "Backup storage name cannot be empty."
        exit 1
    fi
}

# ==============================================================================
# TUI STEP 2: VMID LIST SELECTION (CHECKLIST + ALL + CUSTOM INPUT)
# ==============================================================================
parse_vmid_string() {
    local raw="$1"
    local normalized="${raw//,/ }"
    local -a out=()
    local -A seen=()
    local tok

    for tok in ${normalized}; do
        if [[ "${tok^^}" == "ALL" ]]; then
            local gid
            for gid in "${GUEST_IDS[@]}"; do
                if [[ -z "${seen["${gid}"]:-}" ]]; then
                    out+=("${gid}")
                    seen["${gid}"]=1
                fi
            done
        elif [[ "${tok}" =~ ^[0-9]+$ ]]; then
            if [[ -z "${seen["${tok}"]:-}" ]]; then
                out+=("${tok}")
                seen["${tok}"]=1
            fi
        fi
    done

    printf '%s\n' "${out[@]}"
}

select_target_vmids() {
    TARGET_VMIDS=()

    # Non-interactive / CLI-supplied VMIDs
    if (( CLI_VMIDS_SET == 1 )); then
        local id
        while IFS= read -r id; do
            [[ -n "${id}" ]] && TARGET_VMIDS+=("${id}")
        done < <(parse_vmid_string "${CLI_VMIDS}")

        if (( ${#TARGET_VMIDS[@]} == 0 )); then
            echo -e "${RED}[ERROR] No valid VMIDs found from '${CLI_VMIDS}'.${NC}" >&2
            exit 1
        fi
        return 0
    fi

    # If no guests were auto-discovered (e.g., dry-run off-node), go straight to manual input
    if (( ${#GUEST_IDS[@]} == 0 )); then
        local manual_ids
        manual_ids=$(tui_inputbox "Step 2/3: Enter VMID List" \
            "No local guests detected. Enter VMIDs separated by spaces or commas (e.g., 101 103 104):" \
            "") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }
        local id
        while IFS= read -r id; do
            [[ -n "${id}" ]] && TARGET_VMIDS+=("${id}")
        done < <(parse_vmid_string "${manual_ids}")
        if (( ${#TARGET_VMIDS[@]} == 0 )); then
            tui_msgbox "No VMIDs Provided" "At least one numeric VMID is required."
            exit 1
        fi
        return 0
    fi

    local -a checklist_items=()
    checklist_items+=("ALL"    "Select ALL ${#GUEST_IDS[@]} discovered guest(s) on this node" "OFF")
    checklist_items+=("CUSTOM" "Type custom VMID list manually (space/comma separated)..." "OFF")

    local gid gtype gname gstat gdisk
    for gid in "${GUEST_IDS[@]}"; do
        gtype="${GUEST_TYPE["${gid}"]}"
        gname="${GUEST_NAME["${gid}"]}"
        gstat="${GUEST_STATUS["${gid}"]}"
        gdisk="${GUEST_DISK["${gid}"]}"
        checklist_items+=("${gid}" "$(printf '%-4s | %-20s | %-8s | %s' "${gtype}" "${gname:0:20}" "${gstat}" "${gdisk}")" "OFF")
    done

    while true; do
        local raw_selection=""
        raw_selection=$(tui_checklist "Step 2/3: Select VMID(s) to Backup (Sequential Queue)" \
            "Discovered ${#GUEST_IDS[@]} guest(s) on $(hostname -s 2>/dev/null || hostname). Use [SPACE] to toggle, [ENTER] to confirm.\nBackups run strictly sequentially (1 at a time) to avoid storage I/O contention." \
            "${checklist_items[@]}") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }

        TARGET_VMIDS=()
        local -A seen_ids=()
        local want_all=0 want_custom=0 line

        while IFS= read -r line; do
            line="${line%\"}"
            line="${line#\"}"
            [[ -n "${line}" ]] || continue
            case "${line}" in
                ALL)    want_all=1 ;;
                CUSTOM) want_custom=1 ;;
                *)
                    if [[ "${line}" =~ ^[0-9]+$ && -z "${seen_ids["${line}"]:-}" ]]; then
                        TARGET_VMIDS+=("${line}")
                        seen_ids["${line}"]=1
                    fi
                    ;;
            esac
        done <<< "${raw_selection}"

        if (( want_all == 1 )); then
            TARGET_VMIDS=("${GUEST_IDS[@]}")
            break
        fi

        if (( want_custom == 1 )); then
            local prefill="${TARGET_VMIDS[*]}"
            local manual_in
            manual_in=$(tui_inputbox "Custom VMID List" \
                "Enter VMIDs in backup order (space or comma separated, e.g. 101 103 104):" \
                "${prefill}") || continue
            TARGET_VMIDS=()
            local id
            while IFS= read -r id; do
                [[ -n "${id}" ]] && TARGET_VMIDS+=("${id}")
            done < <(parse_vmid_string "${manual_in}")
        fi

        if (( ${#TARGET_VMIDS[@]} == 0 )); then
            tui_msgbox "No VMID Selected" "Please select at least one VMID using [SPACE] before pressing [ENTER]."
            continue
        fi

        break
    done
}

# ==============================================================================
# TUI STEP 3: PERFORMANCE & BACKUP PROFILE
# ==============================================================================
select_performance_profile() {
    if (( AUTO_YES == 1 || CLI_PROFILE_SET == 1 )); then
        return 0
    fi

    local pchoice
    pchoice=$(tui_menu "Step 3/3: Select Backup Performance Profile" \
        "Choose I/O & compression tuning (all modes run sequentially with flock lock):" \
        "FAST_SAFE" "Recommended — Snapshot | ZSTD Auto-Threads (half cores) | IONice 7 | Unlimited BW" \
        "THROTTLED" "Low-Impact  — Snapshot | ZSTD Auto-Threads | IONice 8 (Idle) | Custom BW Limit" \
        "CUSTOM"    "Advanced    — Customize Mode, Compression, ZSTD Threads, IONice, & BW Limit" \
        "DRYRUN"    "Dry-Run     — Preview exact vzdump commands without running backups") \
        || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }

    case "${pchoice}" in
        FAST_SAFE)
            MODE="snapshot"
            COMPRESS="zstd"
            ZSTD_THREADS=0
            IONICE_LEVEL=7
            BWLIMIT_MIB=0
            ;;
        THROTTLED)
            MODE="snapshot"
            COMPRESS="zstd"
            ZSTD_THREADS=0
            IONICE_LEVEL=8
            local bw_in
            bw_in=$(tui_inputbox "I/O Bandwidth Limit" \
                "Enter max backup I/O bandwidth in MiB/s (0 = unlimited, e.g. 100):" \
                "100") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }
            if [[ "${bw_in}" =~ ^[0-9]+$ ]]; then
                BWLIMIT_MIB="${bw_in}"
            else
                tui_msgbox "Invalid Value" "Invalid number '${bw_in}'. Using 100 MiB/s."
                BWLIMIT_MIB=100
            fi
            ;;
        CUSTOM)
            MODE=$(tui_menu "Backup Mode" "Select vzdump backup mode:" \
                "snapshot" "Live snapshot (zero downtime — recommended)" \
                "suspend"  "Brief guest suspend during backup" \
                "stop"     "Graceful shutdown before backup (highest consistency)") \
                || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }

            COMPRESS=$(tui_menu "Compression Algorithm" "Select backup compression:" \
                "zstd" "Zstandard (fast + high ratio, multi-threaded — recommended)" \
                "lzo"  "LZO (very fast, larger archive size)" \
                "gzip" "GZIP (slower, legacy compatibility)" \
                "0"    "None (uncompressed raw archive)") \
                || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }

            if [[ "${COMPRESS}" == "zstd" ]]; then
                local th_in
                th_in=$(tui_inputbox "ZSTD Threads" \
                    "Number of ZSTD compression threads (0 = Proxmox auto half-cores, 1 = single-thread):" \
                    "${ZSTD_THREADS}") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }
                [[ "${th_in}" =~ ^[0-9]+$ ]] && ZSTD_THREADS="${th_in}"
            fi

            local io_in
            io_in=$(tui_inputbox "IONice Priority (0-8)" \
                "I/O priority (7 = lowest best-effort [default], 8 = idle only):" \
                "${IONICE_LEVEL}") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }
            [[ "${io_in}" =~ ^[0-8]$ ]] && IONICE_LEVEL="${io_in}"

            local bw_in
            bw_in=$(tui_inputbox "I/O Bandwidth Limit (MiB/s)" \
                "Max backup I/O bandwidth in MiB/s (0 = unlimited):" \
                "${BWLIMIT_MIB}") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }
            [[ "${bw_in}" =~ ^[0-9]+$ ]] && BWLIMIT_MIB="${bw_in}"
            ;;
        DRYRUN)
            DRY_RUN=1
            ;;
    esac
}

# ==============================================================================
# FINAL CONFIRMATION
# ==============================================================================
confirm_execution() {
    if (( AUTO_YES == 1 )); then
        return 0
    fi

    local vmid_list="${TARGET_VMIDS[*]}"
    local storage_info="${STORAGE}"
    if [[ -n "${STORAGE_AVAIL_FMT["${STORAGE}"]:-}" ]]; then
        storage_info="${STORAGE} (${STORAGE_TYPE["${STORAGE}"]}, ${STORAGE_AVAIL_FMT["${STORAGE}"]} free)"
    fi

    local comp_label="${COMPRESS}"
    if [[ "${COMPRESS}" == "zstd" ]]; then
        comp_label=$( (( ZSTD_THREADS == 0 )) && echo "zstd (auto half-cores: --zstd 0)" || echo "zstd (--zstd ${ZSTD_THREADS} threads)" )
    fi

    local bw_label mode_label
    bw_label=$( (( BWLIMIT_MIB > 0 )) && echo "${BWLIMIT_MIB} MiB/s ($(( BWLIMIT_MIB * 1024 )) KiB/s)" || echo "Unlimited" )
    mode_label=$( (( DRY_RUN == 1 )) && echo "DRY-RUN (Simulation Only)" || echo "LIVE SEQUENTIAL BACKUP" )

    local summary
    summary=$(printf '%s\n' \
        "Execution      : ${mode_label}" \
        "Proxmox Node   : $(hostname -f 2>/dev/null || hostname)" \
        "Target Storage : ${storage_info}" \
        "VMIDs (${#TARGET_VMIDS[@]})     : ${vmid_list}" \
        "Backup Mode    : ${MODE}" \
        "Compression    : ${comp_label}" \
        "I/O Priority   : ionice ${IONICE_LEVEL}" \
        "I/O BW Limit   : ${bw_label}" \
        "Notes Template : ${NOTES_TEMPLATE}" \
        "Queue Lock     : ${LOCK_FILE} (timeout: ${LOCK_TIMEOUT}s)" \
        "" \
        "Start sequential backup now?")

    if ! tui_yesno "Confirm Proxmox Sequential Backup" "${summary}"; then
        echo -e "${YELLOW}[ABORT] Backup cancelled at confirmation screen.${NC}"
        exit 0
    fi
}

# ==============================================================================
# QUEUED SEQUENTIAL BACKUP ENGINE (Shared flock on /run/pve-backup-restore.lock)
# ==============================================================================
detect_latest_archive_bytes() {
    local vmid="$1"
    local min_epoch="$2"
    local dump_dir="${STORAGE_DUMP_DIR["${STORAGE}"]:-}"

    if [[ -z "${dump_dir}" || ! -d "${dump_dir}" ]]; then
        echo "-1"
        return 0
    fi

    local latest_sz=""
    latest_sz=$(
        find "${dump_dir}" -maxdepth 1 -type f \
            \( -name "vzdump-qemu-${vmid}-*.vma*" -o -name "vzdump-lxc-${vmid}-*.tar*" \) \
            -printf '%T@\t%s\n' 2>/dev/null \
        | awk -F'\t' -v min_t="${min_epoch}" '($1 + 0) >= (min_t - 5) { print $1 "\t" $2 }' \
        | sort -rn \
        | head -n1 \
        | awk -F'\t' '{ print $2 }'
    )

    if [[ "${latest_sz}" =~ ^[0-9]+$ ]]; then
        echo "${latest_sz}"
    else
        echo "-1"
    fi
}

execute_single_guest_backup() {
    local vmid="$1"
    local gname="${GUEST_NAME["${vmid}"]:-VM-${vmid}}"
    local gtype="${GUEST_TYPE["${vmid}"]:-GUEST}"
    local bwlimit_kib=$(( BWLIMIT_MIB * 1024 ))

    local -a backup_cmd=(
        vzdump "${vmid}"
        --storage "${STORAGE}"
        --mode "${MODE}"
        --compress "${COMPRESS}"
        --ionice "${IONICE_LEVEL}"
        --notes-template "${NOTES_TEMPLATE}"
        --quiet "${QUIET}"
    )

    if [[ "${COMPRESS}" == "zstd" ]]; then
        backup_cmd+=(--zstd "${ZSTD_THREADS}")
    fi

    if (( bwlimit_kib > 0 )); then
        backup_cmd+=(--bwlimit "${bwlimit_kib}")
    fi

    log_msg ""
    log_msg "${BLUE}----------------------------------------------------------------------------${NC}"
    log_msg "[$(date '+%H:%M:%S')] ${BOLD}Processing Backup VMID: ${vmid}${NC} (${gtype} | ${gname})"
    log_msg "  Storage : ${STORAGE} | Mode: ${MODE} | Compress: ${COMPRESS}"
    log_msg "  Command : ${backup_cmd[*]}"

    if (( DRY_RUN == 1 )); then
        log_msg "  ${CYAN}[DRY-RUN] Would acquire lock ${LOCK_FILE} and run: ${backup_cmd[*]}${NC}"
        PERF_ROWS+=("${vmid}|${gname:0:14}|${gtype}|0s|0s|N/A|N/A|DRY-RUN")
        return 0
    fi

    local lock_dir="${LOCK_FILE%/*}"
    [[ -d "${lock_dir}" ]] || mkdir -p "${lock_dir}"

    local wait_start="${SECONDS}"
    local wait_sec=0
    local backup_start=0
    local backup_epoch=0
    local backup_sec=0
    local rc=0

    # Shared advisory lock on FD 9 (mutually exclusive with pve-queue.sh & pve-restore-tui.sh)
    exec 9>>"${LOCK_FILE}"
    log_msg "[$(date '+%H:%M:%S')] ${DIM}[QUEUE] Waiting for lock ${LOCK_FILE}...${NC}"
    if ! flock -w "${LOCK_TIMEOUT}" 9; then
        exec 9>&-
        log_msg "[$(date '+%H:%M:%S')] ${RED}[ERROR] Lock timeout after ${LOCK_TIMEOUT}s for VMID ${vmid}!${NC}"
        PERF_ROWS+=("${vmid}|${gname:0:14}|${gtype}|${LOCK_TIMEOUT}s|0s|N/A|N/A|LOCK_TIMEOUT")
        return 1
    fi
    wait_sec=$(( SECONDS - wait_start ))
    log_msg "[$(date '+%H:%M:%S')] ${GREEN}[LOCK ACQUIRED]${NC} Wait: ${wait_sec}s"

    backup_epoch=$(date '+%s')
    backup_start="${SECONDS}"
    if "${backup_cmd[@]}"; then
        rc=0
    else
        rc=$?
    fi
    backup_sec=$(( SECONDS - backup_start ))

    # Release lock FD (never unlink lock file to preserve inode locking semantics)
    exec 9>&-

    if (( rc != 0 )); then
        log_msg "[$(date '+%H:%M:%S')] ${RED}[FAILED]${NC} Backup VMID ${vmid} failed (exit code: ${rc}) after $(format_duration "${backup_sec}")."
        PERF_ROWS+=("${vmid}|${gname:0:14}|${gtype}|${wait_sec}s|$(format_duration "${backup_sec}")|N/A|N/A|FAILED(${rc})")
        return 1
    fi

    # Measure resulting archive size & throughput if local/mounted storage path is available
    local arch_bytes arch_fmt tput_fmt
    arch_bytes=$(detect_latest_archive_bytes "${vmid}" "${backup_epoch}")
    if (( arch_bytes >= 0 )); then
        arch_fmt=$(format_bytes "${arch_bytes}")
        tput_fmt=$(awk -v b="${arch_bytes}" -v s="${backup_sec}" 'BEGIN {
            if (s <= 0) s = 1
            printf "%.1f MiB/s", (b / 1048576) / s
        }')
        TOTAL_BACKUP_BYTES=$(( TOTAL_BACKUP_BYTES + arch_bytes ))
    else
        arch_fmt="Remote/PBS"
        tput_fmt="N/A"
    fi

    log_msg "[$(date '+%H:%M:%S')] ${GREEN}[SUCCESS]${NC} VMID ${vmid} (${gname}) backed up in $(format_duration "${backup_sec}") | Size: ${arch_fmt} (${tput_fmt})"
    PERF_ROWS+=("${vmid}|${gname:0:14}|${gtype}|${wait_sec}s|$(format_duration "${backup_sec}")|${arch_fmt}|${tput_fmt}|OK")
    return 0
}

# ==============================================================================
# MAIN ENTRYPOINT
# ==============================================================================
main() {
    parse_args "$@"

    # Require root unless dry-run or explicit test override
    if [[ "${EUID}" -ne 0 && "${DRY_RUN}" -eq 0 && "${PVE_BACKUP_ALLOW_NONROOT:-0}" -ne 1 ]]; then
        echo -e "${RED}[ERROR] This Proxmox backup tool must be executed as root.${NC}" >&2
        exit 1
    fi

    if (( DRY_RUN == 0 )); then
        local cmd
        for cmd in vzdump flock; do
            if ! command -v "${cmd}" >/dev/null 2>&1; then
                echo -e "${RED}[ERROR] Required command not found: ${cmd}${NC}" >&2
                exit 127
            fi
        done
    fi

    init_logging
    detect_tui

    if [[ "${TUI_BIN}" == "none" && ( "${CLI_VMIDS_SET}" -eq 0 || "${AUTO_YES}" -eq 0 ) ]]; then
        echo -e "${RED}[ERROR] No interactive TTY (/dev/tty) available for TUI mode.${NC}" >&2
        echo "Hint: Run interactively, or pass --storage <NAME> --vmids <IDs> --yes." >&2
        exit 1
    fi

    # Single-pass discovery of storages & guests
    discover_backup_storages
    discover_proxmox_guests

    # TUI Wizard Steps
    select_backup_storage
    select_target_vmids
    select_performance_profile
    confirm_execution

    # Execute Sequential Backup Batch with Performance Telemetry
    [[ -t 1 ]] && clear || true
    print_banner
    log_msg "Start Time      : $(date '+%Y-%m-%d %H:%M:%S %Z')"
    log_msg "Proxmox Node    : $(hostname -f 2>/dev/null || hostname)"
    log_msg "Execution Mode  : $( (( DRY_RUN == 1 )) && echo 'DRY-RUN (No Changes)' || echo 'LIVE SEQUENTIAL BACKUP' )"
    log_msg "Target Storage  : ${STORAGE}${STORAGE_AVAIL_FMT["${STORAGE}"]:+ (${STORAGE_AVAIL_FMT["${STORAGE}"]} free)}"
    log_msg "Target VMIDs    : ${#TARGET_VMIDS[@]} (${TARGET_VMIDS[*]})"
    log_msg "Backup Tuning   : mode=${MODE} | compress=${COMPRESS}$( [[ "${COMPRESS}" == "zstd" ]] && echo "(--zstd ${ZSTD_THREADS})" ) | ionice=${IONICE_LEVEL} | bwlimit=$( (( BWLIMIT_MIB > 0 )) && echo "${BWLIMIT_MIB}MiB/s" || echo "unlimited" )"
    log_msg "Notes Template  : ${NOTES_TEMPLATE}"
    log_msg "Queue Lock      : ${LOCK_FILE} (timeout: ${LOCK_TIMEOUT}s)"
    [[ -n "${LOG_FILE}" ]] && log_msg "Audit Log       : ${LOG_FILE}"

    local batch_start="${SECONDS}"
    local success_count=0
    local -a failed_vms=()
    TOTAL_BACKUP_BYTES=0

    local vmid
    for vmid in "${TARGET_VMIDS[@]}"; do
        if execute_single_guest_backup "${vmid}"; then
            (( ++success_count ))
        else
            failed_vms+=("${vmid}")
        fi
    done

    local batch_elapsed=$(( SECONDS - batch_start ))
    local total_sz_fmt="N/A"
    local avg_tput="N/A"

    if (( DRY_RUN == 1 )); then
        total_sz_fmt="N/A (Dry-Run)"
        avg_tput="N/A (Dry-Run)"
    elif (( TOTAL_BACKUP_BYTES > 0 )); then
        total_sz_fmt=$(format_bytes "${TOTAL_BACKUP_BYTES}")
        avg_tput=$(awk -v b="${TOTAL_BACKUP_BYTES}" -v s="${batch_elapsed}" 'BEGIN {
            if (s <= 0) s = 1
            printf "%.1f MiB/s", (b / 1048576) / s
        }')
    fi

    # Performance & Summary Report Table
    log_msg ""
    log_msg "${BOLD}${BLUE}============================================================================${NC}"
    log_msg "${BOLD}${CYAN}  SEQUENTIAL BACKUP PERFORMANCE & SUMMARY REPORT${NC}"
    log_msg "${BOLD}${BLUE}============================================================================${NC}"
    log_msg "$(printf '%-6s | %-14s | %-4s | %-8s | %-10s | %-10s | %-11s | %s' \
        "VMID" "Guest" "Type" "LockWait" "Duration" "Size" "Throughput" "Result")"
    log_msg "-------|----------------|------|----------|------------|------------|-------------|----------"

    local row r_id r_name r_type r_wait r_dur r_sz r_tput r_res
    for row in "${PERF_ROWS[@]}"; do
        IFS='|' read -r r_id r_name r_type r_wait r_dur r_sz r_tput r_res <<< "${row}"
        log_msg "$(printf '%-6s | %-14s | %-4s | %-8s | %-10s | %-10s | %-11s | %s' \
            "${r_id}" "${r_name}" "${r_type}" "${r_wait}" "${r_dur}" "${r_sz}" "${r_tput}" "${r_res}")"
    done

    log_msg "----------------------------------------------------------------------------"
    log_msg "Finished At     : $(date '+%Y-%m-%d %H:%M:%S %Z')"
    log_msg "Total Duration  : $(format_duration "${batch_elapsed}") | Total Size: ${total_sz_fmt} | Avg Throughput: ${avg_tput}"
    log_msg "Succeeded       : ${GREEN}${success_count}/${#TARGET_VMIDS[@]}${NC} | Failed: ${RED}${#failed_vms[@]}${NC}"
    if (( ${#failed_vms[@]} > 0 )); then
        log_msg "Failed VMIDs    : ${RED}${failed_vms[*]}${NC}"
    fi
    [[ -n "${LOG_FILE}" ]] && log_msg "Audit Log Saved : ${LOG_FILE}"

    if (( ${#failed_vms[@]} > 0 )); then
        print_footer "Sequential backup completed with ${#failed_vms[@]} failure(s)."
        exit 1
    else
        print_footer "All ${success_count} guest(s) backed up successfully."
        exit 0
    fi
}

main "$@"
