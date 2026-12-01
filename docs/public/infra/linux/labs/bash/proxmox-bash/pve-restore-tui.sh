#!/usr/bin/env bash
# ==============================================================================
# Script Name   : pve-restore-tui.sh
# Version       : 2.0.0
# Purpose       : High-performance TUI Batch Restore for Proxmox VE (Inherit VMID)
#                 with Date & VMID selection, Queue Lock (flock), & Perf Telemetry
# Author        : Dimas Oktavian Ramadhan (Oktanetflow)
# Copyright     : Copyright © 2026 Oktanetflow
# Website       : https://oktanetflow.vercel.app/
# Execution     : bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/pve-restore-tui.sh | tr -d '\r')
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
readonly SCRIPT_NAME="pve-restore-tui.sh"
readonly SCRIPT_VERSION="2.0.0"
readonly WATERMARK_LINE="Oktanetflow | Copyright © 2026 Oktanetflow"
readonly BRAND_HEADER="${WATERMARK_LINE}\nDocs & Lab: https://oktanetflow.vercel.app/"
readonly TUI_BACKTITLE="Oktanetflow Proxmox VE Restore TUI v${SCRIPT_VERSION} | Copyright © 2026 Oktanetflow | https://oktanetflow.vercel.app/"

# Default Configuration (Matches Production Inherit Restore Policy)
BACKUP_DIR="${BACKUP_DIR:-/BC-Prod/dump}"
TARGET_STORAGE="${TARGET_STORAGE:-DATA-BC-PROD}"
TARGET_DATE="${TARGET_DATE:-}"
CLI_VMIDS=""
BWLIMIT_MIB=0
LOCK_FILE="${PVE_QUEUE_LOCK:-/run/pve-backup-restore.lock}"
LOCK_TIMEOUT="${PVE_QUEUE_TIMEOUT:-14400}" # 4 Hours (shared with pve-queue.sh)
DRY_RUN=0
AUTO_YES=0
CLI_DIR_SET=0
CLI_STORAGE_SET=0
CLI_DATE_SET=0
CLI_VMIDS_SET=0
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

# Runtime State & Caches (Populated via Single-Pass Scans)
TUI_BIN=""
TERM_ROWS=24
TERM_COLS=80
TUI_H=20
TUI_W=76
TUI_LIST_H=11
INDEX_ELAPSED=0
TOTAL_SELECTED_BYTES=0

declare -a ALL_RECORDS=()       # "vmid<TAB>date<TAB>time<TAB>size<TAB>ext<TAB>filename"
declare -A DATE_COUNTS=()       # date -> archive count
declare -A DATE_VM_SETS=()      # date -> space-padded unique vmids
declare -A DATE_BYTES=()        # date -> total bytes
declare -a SORTED_DATES=()      # newest first

declare -A VM_EXISTS=()         # vmid -> 1
declare -A VM_NAME=()           # vmid -> name
declare -A VM_STATUS=()         # vmid -> running|stopped

declare -A TAG_TO_FILE=()       # checklist tag -> full archive path
declare -A TAG_TO_VMID=()       # checklist tag -> vmid
declare -A TAG_TO_SIZE=()       # checklist tag -> size bytes
declare -A TAG_TO_TIME=()       # checklist tag -> HH:MM:SS
declare -A TAG_TO_DATE=()       # checklist tag -> YYYY_MM_DD

declare -a SELECTED_TAGS=()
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
  ./${SCRIPT_NAME} [OPTIONS]

Options:
  -d, --dir <PATH>          Backup dump directory (default: /BC-Prod/dump)
  -s, --storage <NAME>      Target Proxmox storage (default: DATA-BC-PROD)
      --date <YYYY_MM_DD>   Pre-select backup date (or ALL)
      --vmids <ID,ID,...>   Pre-select comma-separated VMIDs (e.g. 101,105,200)
      --bwlimit <MiB/s>     I/O bandwidth limit in MiB/s (0 = unlimited)
      --lock-timeout <SEC>  Queue lock timeout in seconds (default: 14400)
      --dry-run             Simulate restore without modifying any VM
      --yes                 Skip final confirmation (requires CLI date & vmids)
  -h, --help                Show this help message
EOF
}

parse_args() {
    while [[ $# -gt 0 ]]; do
        case "$1" in
            -d|--dir)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                BACKUP_DIR="${2%/}"
                CLI_DIR_SET=1
                shift 2
                ;;
            -s|--storage)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                TARGET_STORAGE="$2"
                CLI_STORAGE_SET=1
                shift 2
                ;;
            --date)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                TARGET_DATE="$2"
                CLI_DATE_SET=1
                shift 2
                ;;
            --vmids)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                CLI_VMIDS="$2"
                CLI_VMIDS_SET=1
                shift 2
                ;;
            --bwlimit)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                if ! [[ "$2" =~ ^[0-9]+$ ]]; then
                    echo "[ERROR] --bwlimit must be a non-negative integer (MiB/s)." >&2
                    exit 2
                fi
                BWLIMIT_MIB="$2"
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
            *)
                echo "[ERROR] Unknown option: $1 (use --help)" >&2
                exit 2
                ;;
        esac
    done
}

# ==============================================================================
# LOGGING & FORMATTING HELPERS
# ==============================================================================
init_logging() {
    if [[ -w "/var/log" ]]; then
        LOG_FILE="/var/log/pve-restore-tui-$(date '+%Y%m%d-%H%M%S').log"
    elif [[ -w "/tmp" ]]; then
        LOG_FILE="/tmp/pve-restore-tui-$(date '+%Y%m%d-%H%M%S').log"
    else
        LOG_FILE=""
    fi
}

log_msg() {
    local msg="$1"
    printf '%b\n' "${msg}"
    if [[ -n "${LOG_FILE}" ]]; then
        # Strip ANSI escape sequences when writing to audit log
        printf '%b\n' "${msg}" | sed -E $'s/\x1B\\[[0-9;]*[mK]//g' >> "${LOG_FILE}" 2>/dev/null || true
    fi
}

print_banner() {
    echo -e "${BOLD}${BLUE}============================================================================${NC}"
    echo -e "${BOLD}${CYAN}        OKTANETFLOW PROXMOX VE BATCH RESTORE (TUI / INHERIT VMID)           ${NC}"
    echo -e "${CYAN}${BRAND_HEADER}${NC}"
    echo -e "${BOLD}${BLUE}============================================================================${NC}"
}

print_footer() {
    local status_text="${1:-Batch restore task completed.}"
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
    # Verify /dev/tty can actually be opened (avoids false positives in headless cron/CI)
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

    # Detect terminal dimensions safely via /dev/tty
    local size_out=""
    size_out=$(stty size </dev/tty 2>/dev/null || true)
    if [[ "${size_out}" =~ ^([0-9]+)[[:space:]]+([0-9]+)$ ]]; then
        TERM_ROWS="${BASH_REMATCH[1]}"
        TERM_COLS="${BASH_REMATCH[2]}"
    fi

    # Clamp UI box dimensions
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
            printf '  [%2d] %-14s %-4s %s\n' "${idx}" "${items[i]}" "[${items[i+2]}]" "${items[i+1]}" >/dev/tty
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
# PERFORMANCE-OPTIMIZED SINGLE-PASS DISCOVERY & INDEXING
# ==============================================================================

# Cache all existing QEMU VMs with a SINGLE `qm list` call (avoids N+1 Perl boots)
load_proxmox_vm_cache() {
    VM_EXISTS=()
    VM_NAME=()
    VM_STATUS=()

    if ! command -v qm >/dev/null 2>&1; then
        return 0
    fi

    local vmid name status rest
    while read -r vmid name status rest; do
        [[ "${vmid}" =~ ^[0-9]+$ ]] || continue
        VM_EXISTS["${vmid}"]=1
        VM_NAME["${vmid}"]="${name}"
        VM_STATUS["${vmid}"]="${status}"
    done < <(qm list 2>/dev/null || true)
}

# Single-pass backup directory indexer: O(1) process spawns instead of O(N) ls/basename/cut/stat
index_backup_directory() {
    local dir="$1"
    ALL_RECORDS=()
    DATE_COUNTS=()
    DATE_VM_SETS=()
    DATE_BYTES=()
    SORTED_DATES=()

    local scan_start="${SECONDS}"

    # Single GNU find + single awk pass to parse size, vmid, date, time, format
    local record
    while IFS= read -r record; do
        [[ -n "${record}" ]] || continue
        ALL_RECORDS+=("${record}")
    done < <(
        find "${dir}" -maxdepth 1 -type f -name 'vzdump-qemu-*' -printf '%s\t%f\n' 2>/dev/null \
        | awk -F'\t' '
            {
                sz = $1
                fn = $2
                # Match: vzdump-qemu-<VMID>-<YYYY>_<MM>_<DD>-<HH>_<MM>_<SS>.vma(.zst|.gz|.lzo)?
                if (match(fn, /^vzdump-qemu-([0-9]+)-([0-9]{4}_[0-9]{2}_[0-9]{2})-([0-9]{2}_[0-9]{2}_[0-9]{2})\.(vma(\.[a-z0-9]+)?)$/)) {
                    n = split(fn, parts, "-")
                    vmid = parts[3]
                    dt   = parts[4]
                    rest = parts[5]
                    dot  = index(rest, ".")
                    tm   = substr(rest, 1, dot - 1)
                    ext  = substr(rest, dot + 1)
                    gsub(/_/, ":", tm)
                    printf "%s\t%s\t%s\t%s\t%s\t%s\n", vmid, dt, tm, sz, ext, fn
                }
            }
        ' \
        | sort -t$'\t' -k1,1n -k2,2r -k3,3r
    )

    if (( ${#ALL_RECORDS[@]} == 0 )); then
        return 1
    fi

    # Aggregate date summaries in pure Bash (zero forks)
    local vmid dt tm sz ext fn
    for record in "${ALL_RECORDS[@]}"; do
        IFS=$'\t' read -r vmid dt tm sz ext fn <<< "${record}"
        DATE_COUNTS["${dt}"]=$(( ${DATE_COUNTS["${dt}"]:-0} + 1 ))
        DATE_BYTES["${dt}"]=$(( ${DATE_BYTES["${dt}"]:-0} + sz ))
        if [[ " ${DATE_VM_SETS["${dt}"]:-} " != *" ${vmid} "* ]]; then
            DATE_VM_SETS["${dt}"]="${DATE_VM_SETS["${dt}"]:-} ${vmid}"
        fi
    done

    # Sort unique dates newest-first
    while IFS= read -r dt; do
        [[ -n "${dt}" ]] && SORTED_DATES+=("${dt}")
    done < <(printf '%s\n' "${!DATE_COUNTS[@]}" | sort -r)

    INDEX_ELAPSED=$(( SECONDS - scan_start ))
    return 0
}

# ==============================================================================
# TUI STEP 1: BACKUP DIRECTORY SELECTION
# ==============================================================================
select_backup_dir() {
    if (( CLI_DIR_SET == 1 )); then
        if [[ ! -d "${BACKUP_DIR}" ]]; then
            echo -e "${RED}[ERROR] Backup directory not found: ${BACKUP_DIR}${NC}" >&2
            exit 1
        fi
        return 0
    fi

    local -a menu_items=()
    local -A seen_dirs=()

    # Include default production dump path first if it exists
    if [[ -d "${BACKUP_DIR}" ]]; then
        menu_items+=("${BACKUP_DIR}" "Default Production Dump Directory")
        seen_dirs["${BACKUP_DIR}"]=1
    fi

    # Discover additional Proxmox backup paths from /etc/pve/storage.cfg (single awk pass)
    if [[ -r /etc/pve/storage.cfg ]]; then
        local sid spath dump_path
        while IFS=$'\t' read -r sid spath; do
            [[ -n "${spath}" ]] || continue
            dump_path="${spath%/}/dump"
            if [[ -d "${dump_path}" && -z "${seen_dirs["${dump_path}"]:-}" ]]; then
                menu_items+=("${dump_path}" "Proxmox Storage: ${sid}")
                seen_dirs["${dump_path}"]=1
            fi
        done < <(
            awk '
                /^[a-z]+:[[:space:]]+/ {
                    if (sid != "" && has_backup && path != "") printf "%s\t%s\n", sid, path
                    sid = $2; path = ""; has_backup = 0
                }
                /^[[:space:]]+path[[:space:]]+/    { path = $2 }
                /^[[:space:]]+content[[:space:]]+/ { if ($0 ~ /backup/) has_backup = 1 }
                END { if (sid != "" && has_backup && path != "") printf "%s\t%s\n", sid, path }
            ' /etc/pve/storage.cfg 2>/dev/null || true
        )
    fi

    # Also check standard local Proxmox dump dir
    if [[ -d "/var/lib/vz/dump" && -z "${seen_dirs["/var/lib/vz/dump"]:-}" ]]; then
        menu_items+=("/var/lib/vz/dump" "Local Proxmox Dump Directory")
        seen_dirs["/var/lib/vz/dump"]=1
    fi

    menu_items+=("CUSTOM" "Enter custom backup directory path...")

    local choice
    choice=$(tui_menu "Step 1/4: Select Backup Directory" \
        "Choose the vzdump backup directory to scan for QEMU archives:" \
        "${menu_items[@]}") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }

    if [[ "${choice}" == "CUSTOM" ]]; then
        choice=$(tui_inputbox "Custom Backup Directory" \
            "Enter the absolute path containing vzdump-qemu-*.vma* archives:" \
            "${BACKUP_DIR}") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }
    fi

    BACKUP_DIR="${choice%/}"
    if [[ ! -d "${BACKUP_DIR}" ]]; then
        tui_msgbox "Directory Not Found" "The directory does not exist:\n\n  ${BACKUP_DIR}"
        exit 1
    fi
}

# ==============================================================================
# TUI STEP 2: DATE SELECTION
# ==============================================================================
select_backup_date() {
    if (( CLI_DATE_SET == 1 )); then
        return 0
    fi

    local -a menu_items=()
    local dt count vm_count sz_fmt
    local -a vm_arr=()

    for dt in "${SORTED_DATES[@]}"; do
        count="${DATE_COUNTS["${dt}"]}"
        read -r -a vm_arr <<< "${DATE_VM_SETS["${dt}"]}"
        vm_count="${#vm_arr[@]}"
        sz_fmt=$(format_bytes "${DATE_BYTES["${dt}"]}")
        menu_items+=("${dt}" "$(printf '%2d VM(s) | %2d archive(s) | %s' "${vm_count}" "${count}" "${sz_fmt}")")
    done

    menu_items+=("ALL"    "All dates (${#ALL_RECORDS[@]} total archives — pre-selects latest per VMID)")
    menu_items+=("CUSTOM" "Enter a custom date filter (YYYY_MM_DD)...")

    local choice
    choice=$(tui_menu "Step 2/4: Select Backup Date" \
        "Scanned ${#ALL_RECORDS[@]} QEMU backup(s) across ${#SORTED_DATES[@]} date(s) in ${BACKUP_DIR}\nSelect the backup date to restore from:" \
        "${menu_items[@]}") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }

    if [[ "${choice}" == "CUSTOM" ]]; then
        choice=$(tui_inputbox "Custom Backup Date" \
            "Enter backup date (format: YYYY_MM_DD, e.g., 2026_11_09):" \
            "${SORTED_DATES[0]:-$(date '+%Y_%m_%d')}") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }
    fi

    TARGET_DATE="${choice}"
}

# ==============================================================================
# TUI STEP 3: VMID SELECTION (CHECKLIST)
# ==============================================================================
select_vmids() {
    TAG_TO_FILE=()
    TAG_TO_VMID=()
    TAG_TO_SIZE=()
    TAG_TO_TIME=()
    TAG_TO_DATE=()
    SELECTED_TAGS=()

    # Filter records matching TARGET_DATE and detect duplicate VMIDs in the filtered set
    local -a matched_records=()
    local -A vmid_freq=()
    local record vmid dt tm sz ext fn

    for record in "${ALL_RECORDS[@]}"; do
        IFS=$'\t' read -r vmid dt tm sz ext fn <<< "${record}"
        if [[ "${TARGET_DATE}" == "ALL" || "${dt}" == "${TARGET_DATE}"* ]]; then
            matched_records+=("${record}")
            vmid_freq["${vmid}"]=$(( ${vmid_freq["${vmid}"]:-0} + 1 ))
        fi
    done

    if (( ${#matched_records[@]} == 0 )); then
        tui_msgbox "No Backups Found" \
            "No QEMU backup archives matched date '${TARGET_DATE}' in:\n  ${BACKUP_DIR}"
        exit 1
    fi

    # Build checklist items (records are already sorted by VMID asc, date desc, time desc)
    local -a checklist_items=()
    local -A seen_vmid_default=()
    local -A cli_vmid_map=()

    if (( CLI_VMIDS_SET == 1 )); then
        local IFS=',' cid
        for cid in ${CLI_VMIDS}; do
            cid="${cid// /}"
            [[ -n "${cid}" ]] && cli_vmid_map["${cid}"]=1
        done
    fi

    local tag sz_fmt fmt_short state_label default_on
    for record in "${matched_records[@]}"; do
        IFS=$'\t' read -r vmid dt tm sz ext fn <<< "${record}"

        # Disambiguate tag if multiple snapshots exist for the same VMID
        if (( vmid_freq["${vmid}"] > 1 )); then
            if [[ "${TARGET_DATE}" == "ALL" ]]; then
                tag="${vmid}@${dt}_${tm}"
            else
                tag="${vmid}@${tm}"
            fi
        else
            tag="${vmid}"
        fi

        TAG_TO_FILE["${tag}"]="${BACKUP_DIR}/${fn}"
        TAG_TO_VMID["${tag}"]="${vmid}"
        TAG_TO_SIZE["${tag}"]="${sz}"
        TAG_TO_TIME["${tag}"]="${tm}"
        TAG_TO_DATE["${tag}"]="${dt}"

        # Pre-select only the latest snapshot per VMID
        if [[ -z "${seen_vmid_default["${vmid}"]:-}" ]]; then
            seen_vmid_default["${vmid}"]=1
            default_on="ON"
        else
            default_on="OFF"
        fi

        # If CLI --vmids was specified, select directly without opening checklist
        if (( CLI_VMIDS_SET == 1 )); then
            if [[ -n "${cli_vmid_map["${vmid}"]:-}" && "${default_on}" == "ON" ]]; then
                SELECTED_TAGS+=("${tag}")
            fi
            continue
        fi

        sz_fmt=$(format_bytes "${sz}")
        fmt_short="${ext#vma.}"
        [[ "${fmt_short}" == "vma" ]] && fmt_short="raw"

        if [[ -n "${VM_EXISTS["${vmid}"]:-}" ]]; then
            local vname="${VM_NAME["${vmid}"]:-unnamed}"
            local vstat="${VM_STATUS["${vmid}"]:-unknown}"
            state_label="[OVERWRITE: ${vstat}/${vname:0:14}]"
        else
            state_label="[NEW VM]"
        fi

        if [[ "${TARGET_DATE}" == "ALL" ]]; then
            checklist_items+=("${tag}" "$(printf '%s %s | %9s | %-3s | %s' "${dt}" "${tm}" "${sz_fmt}" "${fmt_short}" "${state_label}")" "${default_on}")
        else
            checklist_items+=("${tag}" "$(printf '%s | %9s | %-3s | %s' "${tm}" "${sz_fmt}" "${fmt_short}" "${state_label}")" "${default_on}")
        fi
    done

    if (( CLI_VMIDS_SET == 1 )); then
        if (( ${#SELECTED_TAGS[@]} == 0 )); then
            echo -e "${RED}[ERROR] None of the requested VMIDs (${CLI_VMIDS}) matched date '${TARGET_DATE}'.${NC}" >&2
            exit 1
        fi
        return 0
    fi

    # Interactive selection loop (prevents accidental double-restore of same VMID)
    while true; do
        local raw_selection=""
        raw_selection=$(tui_checklist "Step 3/4: Select VMID(s) to Restore (Date: ${TARGET_DATE})" \
            "Use [UP/DOWN] to navigate, [SPACE] to toggle VMID, [ENTER] to confirm.\nLatest archive per VMID is pre-selected. Existing VMs will be overwritten (--force 1)." \
            "${checklist_items[@]}") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }

        SELECTED_TAGS=()
        local -A chosen_vmids=()
        local duplicate_vmid=""
        local line

        while IFS= read -r line; do
            line="${line%\"}"
            line="${line#\"}"
            [[ -n "${line}" ]] || continue
            [[ -n "${TAG_TO_FILE["${line}"]:-}" ]] || continue
            local vid="${TAG_TO_VMID["${line}"]}"
            if [[ -n "${chosen_vmids["${vid}"]:-}" ]]; then
                duplicate_vmid="${vid}"
            fi
            chosen_vmids["${vid}"]=1
            SELECTED_TAGS+=("${line}")
        done <<< "${raw_selection}"

        if (( ${#SELECTED_TAGS[@]} == 0 )); then
            tui_msgbox "No VMID Selected" "Please select at least one VMID using [SPACE] before pressing [ENTER]."
            continue
        fi

        if [[ -n "${duplicate_vmid}" ]]; then
            tui_msgbox "Duplicate VMID Selected" \
                "You selected multiple snapshots for VMID ${duplicate_vmid}.\nPlease select only ONE snapshot per VMID to avoid redundant restore I/O."
            continue
        fi

        break
    done
}

# ==============================================================================
# TUI STEP 4: TARGET STORAGE & PERFORMANCE OPTIONS
# ==============================================================================
select_target_storage_and_options() {
    if (( CLI_STORAGE_SET == 0 )); then
        local -a storage_items=()
        local -A seen_storages=()

        # Query active VM-disk storages once via pvesm
        if command -v pvesm >/dev/null 2>&1; then
            local sname stype sstatus stotal sused savail spct avail_fmt
            while read -r sname stype sstatus stotal sused savail spct; do
                [[ "${sname}" == "Name" || -z "${sname}" ]] && continue
                [[ "${sstatus}" != "active" ]] && continue
                if [[ "${savail}" =~ ^[0-9]+$ ]]; then
                    avail_fmt=$(format_bytes "$(( savail * 1024 ))")
                else
                    avail_fmt="N/A"
                fi
                # Place default TARGET_STORAGE at top if found
                if [[ "${sname}" == "${TARGET_STORAGE}" ]]; then
                    storage_items=("${sname}" "$(printf '%-10s | %10s free (Default)' "${stype}" "${avail_fmt}")" "${storage_items[@]}")
                else
                    storage_items+=("${sname}" "$(printf '%-10s | %10s free' "${stype}" "${avail_fmt}")")
                fi
                seen_storages["${sname}"]=1
            done < <(pvesm status -content images 2>/dev/null || true)
        fi

        if [[ -z "${seen_storages["${TARGET_STORAGE}"]:-}" ]]; then
            storage_items=("${TARGET_STORAGE}" "Configured Default Target Storage" "${storage_items[@]}")
        fi
        storage_items+=("CUSTOM" "Enter custom storage name...")

        local schoice
        schoice=$(tui_menu "Step 4/4: Select Target Storage" \
            "Select the Proxmox target storage for the restored VM disks:" \
            "${storage_items[@]}") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }

        if [[ "${schoice}" == "CUSTOM" ]]; then
            schoice=$(tui_inputbox "Custom Target Storage" \
                "Enter the Proxmox storage ID (e.g., DATA-BC-PROD, local-lvm):" \
                "${TARGET_STORAGE}") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }
        fi
        TARGET_STORAGE="${schoice}"
    fi

    # Optional Performance / Execution Mode selection (only in interactive TUI mode)
    if (( AUTO_YES == 0 && DRY_RUN == 0 && BWLIMIT_MIB == 0 )); then
        local mode_choice
        mode_choice=$(tui_menu "Restore Execution & I/O Options" \
            "Choose execution mode (default: Full Speed Restore with Queue Lock):" \
            "NORMAL"   "Restore Now — Unlimited I/O | Inherit VMID | STOPPED | Onboot=0" \
            "THROTTLE" "Set Bandwidth Limit (MiB/s) — Protect production storage I/O" \
            "DRYRUN"   "Dry-Run Simulation — Preview commands without changing any VM") \
            || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }

        case "${mode_choice}" in
            THROTTLE)
                local bw_in
                bw_in=$(tui_inputbox "I/O Bandwidth Limit" \
                    "Enter max restore I/O rate in MiB/s (0 = unlimited, e.g. 150):" \
                    "150") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }
                if [[ "${bw_in}" =~ ^[0-9]+$ ]]; then
                    BWLIMIT_MIB="${bw_in}"
                else
                    tui_msgbox "Invalid Value" "Invalid number '${bw_in}'. Falling back to unlimited (0 MiB/s)."
                    BWLIMIT_MIB=0
                fi
                ;;
            DRYRUN)
                DRY_RUN=1
                ;;
        esac
    fi
}

# ==============================================================================
# FINAL CONFIRMATION
# ==============================================================================
confirm_execution() {
    local total_bytes=0 running_count=0
    local tag vid vmid_list="" running_list=""

    for tag in "${SELECTED_TAGS[@]}"; do
        vid="${TAG_TO_VMID["${tag}"]}"
        total_bytes=$(( total_bytes + TAG_TO_SIZE["${tag}"] ))
        vmid_list="${vmid_list:+${vmid_list}, }${vid}"
        if [[ "${VM_STATUS["${vid}"]:-}" == "running" ]]; then
            (( ++running_count ))
            running_list="${running_list:+${running_list}, }${vid}"
        fi
    done

    TOTAL_SELECTED_BYTES="${total_bytes}"
    local total_fmt bw_label mode_label warn_line=""
    total_fmt=$(format_bytes "${total_bytes}")
    bw_label=$( (( BWLIMIT_MIB > 0 )) && echo "${BWLIMIT_MIB} MiB/s ($(( BWLIMIT_MIB * 1024 )) KiB/s)" || echo "Unlimited" )
    mode_label=$( (( DRY_RUN == 1 )) && echo "DRY-RUN (Simulation Only)" || echo "LIVE RESTORE (--force 1)" )

    if (( running_count > 0 )); then
        warn_line="\nWARNING: ${running_count} VM(s) currently RUNNING (${running_list}) will be STOPPED before overwrite!"
    fi

    if (( AUTO_YES == 1 )); then
        return 0
    fi

    local summary
    summary=$(printf '%s\n' \
        "Mode           : ${mode_label}" \
        "Node           : $(hostname -f 2>/dev/null || hostname)" \
        "Backup Dir     : ${BACKUP_DIR}" \
        "Selected Date  : ${TARGET_DATE}" \
        "Target Storage : ${TARGET_STORAGE}" \
        "VMIDs (${#SELECTED_TAGS[@]})     : ${vmid_list}" \
        "Archive Total  : ${total_fmt}" \
        "I/O BW Limit   : ${bw_label}" \
        "Queue Lock     : ${LOCK_FILE} (timeout: ${LOCK_TIMEOUT}s)" \
        "Post-Restore   : STOPPED / onboot=0${warn_line}" \
        "" \
        "Proceed with batch restore?")

    if ! tui_yesno "Confirm Proxmox Batch Restore" "${summary}"; then
        echo -e "${YELLOW}[ABORT] Restore cancelled at confirmation screen.${NC}"
        exit 0
    fi
}

# ==============================================================================
# QUEUED RESTORE ENGINE (Shared flock on /run/pve-backup-restore.lock)
# ==============================================================================
execute_single_vm_restore() {
    local vmid="$1"
    local archive="$2"
    local size_bytes="$3"
    local filename="${archive##*/}"
    local size_fmt
    size_fmt=$(format_bytes "${size_bytes}")

    local bwlimit_kib=$(( BWLIMIT_MIB * 1024 ))
    local -a restore_cmd=(qmrestore "${archive}" "${vmid}" --storage "${TARGET_STORAGE}" --force 1)
    if (( bwlimit_kib > 0 )); then
        restore_cmd+=(--bwlimit "${bwlimit_kib}")
    fi

    log_msg ""
    log_msg "${BLUE}----------------------------------------------------------------------------${NC}"
    log_msg "[$(date '+%H:%M:%S')] ${BOLD}Processing VMID: ${vmid}${NC} (${size_fmt})"
    log_msg "  Archive        : ${filename}"
    log_msg "  Target Storage : ${TARGET_STORAGE}"
    log_msg "  Command        : ${restore_cmd[*]}"

    if (( DRY_RUN == 1 )); then
        if [[ "${VM_STATUS["${vmid}"]:-}" == "running" ]]; then
            log_msg "  ${YELLOW}[DRY-RUN] Would stop running VM ${vmid}: qm stop ${vmid} --skiplock 1${NC}"
        fi
        log_msg "  ${CYAN}[DRY-RUN] Would acquire lock ${LOCK_FILE} and run: ${restore_cmd[*]}${NC}"
        log_msg "  ${CYAN}[DRY-RUN] Would run: qm set ${vmid} --onboot 0${NC}"
        PERF_ROWS+=("${vmid}|${size_fmt}|0s|0s|N/A|DRY-RUN")
        return 0
    fi

    # Ensure lock parent directory exists
    local lock_dir="${LOCK_FILE%/*}"
    [[ -d "${lock_dir}" ]] || mkdir -p "${lock_dir}"

    # Acquire per-VM advisory flock on FD 9 (100% compatible with /usr/local/bin/pve-queue.sh)
    local wait_start="${SECONDS}"
    local wait_sec=0
    local restore_start=0
    local restore_sec=0
    local rc=0

    exec 9>>"${LOCK_FILE}"
    log_msg "[$(date '+%H:%M:%S')] ${DIM}[QUEUE] Waiting for lock ${LOCK_FILE}...${NC}"
    if ! flock -w "${LOCK_TIMEOUT}" 9; then
        exec 9>&-
        log_msg "[$(date '+%H:%M:%S')] ${RED}[ERROR] Lock timeout after ${LOCK_TIMEOUT}s for VMID ${vmid}!${NC}"
        PERF_ROWS+=("${vmid}|${size_fmt}|${LOCK_TIMEOUT}s|0s|N/A|LOCK_TIMEOUT")
        return 1
    fi
    wait_sec=$(( SECONDS - wait_start ))
    log_msg "[$(date '+%H:%M:%S')] ${GREEN}[LOCK ACQUIRED]${NC} Wait: ${wait_sec}s"

    # Pre-restore safety: stop VM if running (qmrestore --force fails on running VMs)
    local pre_status
    pre_status=$(qm status "${vmid}" 2>/dev/null | awk '{print $2}' || true)
    if [[ "${pre_status}" == "running" ]]; then
        log_msg "[$(date '+%H:%M:%S')] ${YELLOW}[PRE-STOP] VMID ${vmid} is running. Stopping before --force restore...${NC}"
        if ! qm stop "${vmid}" --skiplock 1; then
            exec 9>&-
            log_msg "[$(date '+%H:%M:%S')] ${RED}[ERROR] Failed to stop running VMID ${vmid}!${NC}"
            PERF_ROWS+=("${vmid}|${size_fmt}|${wait_sec}s|0s|N/A|STOP_FAILED")
            return 1
        fi
    fi

    # Run qmrestore and measure exact restore duration
    restore_start="${SECONDS}"
    if "${restore_cmd[@]}"; then
        rc=0
    else
        rc=$?
    fi
    restore_sec=$(( SECONDS - restore_start ))

    if (( rc != 0 )); then
        exec 9>&-
        log_msg "[$(date '+%H:%M:%S')] ${RED}[ERROR] qmrestore for VMID ${vmid} failed (exit code: ${rc}) after $(format_duration "${restore_sec}")!${NC}"
        PERF_ROWS+=("${vmid}|${size_fmt}|${wait_sec}s|$(format_duration "${restore_sec}")|N/A|FAILED(${rc})")
        return 1
    fi

    # Enforce onboot=0
    log_msg "[$(date '+%H:%M:%S')] Setting onboot=0 for VMID ${vmid}..."
    if ! qm set "${vmid}" --onboot 0; then
        log_msg "[$(date '+%H:%M:%S')] ${YELLOW}[WARNING] Failed to set --onboot 0 on VMID ${vmid}.${NC}"
    fi

    # Verify stopped state (only call qm stop if actually running)
    local post_status
    post_status=$(qm status "${vmid}" 2>/dev/null | awk '{print $2}' || true)
    if [[ "${post_status}" == "running" ]]; then
        log_msg "[$(date '+%H:%M:%S')] ${YELLOW}[WARNING] VMID ${vmid} detected running. Stopping...${NC}"
        qm stop "${vmid}" --skiplock 1 || true
    fi

    # Release lock FD (never unlink lock file to preserve inode locking semantics)
    exec 9>&-

    # Calculate effective archive throughput (MiB/s)
    local throughput
    throughput=$(awk -v b="${size_bytes}" -v s="${restore_sec}" 'BEGIN {
        if (s <= 0) s = 1
        printf "%.1f MiB/s", (b / 1048576) / s
    }')

    log_msg "[$(date '+%H:%M:%S')] ${GREEN}[SUCCESS]${NC} VMID ${vmid} restored in $(format_duration "${restore_sec}") (${throughput}) | Status: STOPPED, Onboot: 0"
    PERF_ROWS+=("${vmid}|${size_fmt}|${wait_sec}s|$(format_duration "${restore_sec}")|${throughput}|OK")
    return 0
}

# ==============================================================================
# MAIN ENTRYPOINT
# ==============================================================================
main() {
    parse_args "$@"

    # Require root unless dry-run or explicit test override
    if [[ "${EUID}" -ne 0 && "${DRY_RUN}" -eq 0 && "${PVE_RESTORE_ALLOW_NONROOT:-0}" -ne 1 ]]; then
        echo -e "${RED}[ERROR] This Proxmox restore tool must be executed as root.${NC}" >&2
        exit 1
    fi

    # Check Proxmox commands in live mode
    if (( DRY_RUN == 0 )); then
        local cmd
        for cmd in qmrestore qm flock; do
            if ! command -v "${cmd}" >/dev/null 2>&1; then
                echo -e "${RED}[ERROR] Required command not found: ${cmd}${NC}" >&2
                exit 127
            fi
        done
    fi

    init_logging
    detect_tui

    # Ensure TTY is present if interactive steps are needed
    if [[ "${TUI_BIN}" == "none" && ( "${CLI_DATE_SET}" -eq 0 || "${CLI_VMIDS_SET}" -eq 0 || "${AUTO_YES}" -eq 0 ) ]]; then
        echo -e "${RED}[ERROR] No interactive TTY (/dev/tty) available for TUI mode.${NC}" >&2
        echo "Hint: Run interactively, or pass --dir, --storage, --date, --vmids, and --yes." >&2
        exit 1
    fi

    # Step 1: Backup directory
    select_backup_dir

    # Single-pass fast indexing + Proxmox VM cache
    if ! index_backup_directory "${BACKUP_DIR}"; then
        if [[ "${TUI_BIN}" != "none" ]]; then
            tui_msgbox "No Archives Found" "No valid vzdump-qemu-*.vma* archives found in:\n\n  ${BACKUP_DIR}"
        else
            echo -e "${RED}[ERROR] No valid vzdump-qemu-*.vma* archives found in ${BACKUP_DIR}.${NC}" >&2
        fi
        exit 1
    fi
    load_proxmox_vm_cache

    # Step 2: Date selection
    select_backup_date

    # Step 3: VMID checklist
    select_vmids

    # Step 4: Target storage & I/O options
    select_target_storage_and_options

    # Confirmation
    confirm_execution

    # Execute batch restore with performance telemetry
    [[ -t 1 ]] && clear || true
    print_banner
    log_msg "Start Time      : $(date '+%Y-%m-%d %H:%M:%S %Z')"
    log_msg "Proxmox Node    : $(hostname -f 2>/dev/null || hostname)"
    log_msg "Execution Mode  : $( (( DRY_RUN == 1 )) && echo 'DRY-RUN (No Changes)' || echo 'LIVE RESTORE (Inherit VMID)' )"
    log_msg "Backup Dir      : ${BACKUP_DIR} (Indexed ${#ALL_RECORDS[@]} archives in ${INDEX_ELAPSED:-0}s)"
    log_msg "Selected Date   : ${TARGET_DATE}"
    log_msg "Target Storage  : ${TARGET_STORAGE}"
    log_msg "Selected VMIDs  : ${#SELECTED_TAGS[@]} ($(format_bytes "${TOTAL_SELECTED_BYTES:-0}"))"
    log_msg "I/O BW Limit    : $( (( BWLIMIT_MIB > 0 )) && echo "${BWLIMIT_MIB} MiB/s" || echo 'Unlimited' )"
    log_msg "Queue Lock      : ${LOCK_FILE} (timeout: ${LOCK_TIMEOUT}s)"
    [[ -n "${LOG_FILE}" ]] && log_msg "Audit Log       : ${LOG_FILE}"

    local batch_start="${SECONDS}"
    local success_count=0
    local failed_count=0
    local restored_bytes=0
    local tag vid arch sz

    for tag in "${SELECTED_TAGS[@]}"; do
        vid="${TAG_TO_VMID["${tag}"]}"
        arch="${TAG_TO_FILE["${tag}"]}"
        sz="${TAG_TO_SIZE["${tag}"]}"

        if execute_single_vm_restore "${vid}" "${arch}" "${sz}"; then
            (( ++success_count ))
            restored_bytes=$(( restored_bytes + sz ))
        else
            (( ++failed_count ))
        fi
    done

    local batch_elapsed=$(( SECONDS - batch_start ))
    local avg_throughput
    if (( DRY_RUN == 1 )); then
        avg_throughput="N/A (Dry-Run)"
    else
        avg_throughput=$(awk -v b="${restored_bytes}" -v s="${batch_elapsed}" 'BEGIN {
            if (b <= 0) { print "N/A"; exit }
            if (s <= 0) s = 1
            printf "%.1f MiB/s", (b / 1048576) / s
        }')
    fi

    # Performance & Summary Report Table
    log_msg ""
    log_msg "${BOLD}${BLUE}============================================================================${NC}"
    log_msg "${BOLD}${CYAN}  BATCH RESTORE PERFORMANCE & SUMMARY REPORT${NC}"
    log_msg "${BOLD}${BLUE}============================================================================${NC}"
    log_msg "$(printf '%-8s | %-11s | %-9s | %-12s | %-13s | %s' \
        "VMID" "Archive" "LockWait" "Duration" "Throughput" "Result")"
    log_msg "---------|-------------|-----------|--------------|---------------|-----------"

    local row r_vmid r_sz r_wait r_dur r_tput r_res
    for row in "${PERF_ROWS[@]}"; do
        IFS='|' read -r r_vmid r_sz r_wait r_dur r_tput r_res <<< "${row}"
        log_msg "$(printf '%-8s | %-11s | %-9s | %-12s | %-13s | %s' \
            "${r_vmid}" "${r_sz}" "${r_wait}" "${r_dur}" "${r_tput}" "${r_res}")"
    done

    log_msg "----------------------------------------------------------------------------"
    log_msg "Finished At     : $(date '+%Y-%m-%d %H:%M:%S %Z')"
    log_msg "Total Duration  : $(format_duration "${batch_elapsed}") | Avg Throughput: ${avg_throughput}"
    log_msg "Succeeded       : ${GREEN}${success_count}${NC} | Failed: ${RED}${failed_count}${NC}"
    [[ -n "${LOG_FILE}" ]] && log_msg "Audit Log Saved : ${LOG_FILE}"

    if (( failed_count > 0 )); then
        print_footer "Batch restore completed with ${failed_count} failure(s)."
        exit 1
    else
        print_footer "Batch restore completed successfully."
        exit 0
    fi
}

main "$@"
