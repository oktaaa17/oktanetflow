#!/usr/bin/env bash
# ==============================================================================
# Script Name   : pull_backup.sh
# Version       : 2.0.0
# Purpose       : High-performance TUI Proxmox Backup Pull Engine via SSH/Rsync
#                 with SSH Multiplexing, Live Remote Indexing, Partial-Dir Resume,
#                 Optional Parallel Streams, Disk Pre-Flight, & Perf Telemetry
# Author        : Dimas Oktavian Ramadhan (Oktanetflow)
# Copyright     : Copyright © 2026 Oktanetflow
# Website       : https://oktanetflow.vercel.app/
# Execution     : bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/pull_backup.sh | tr -d '\r')
# ==============================================================================

set -uo pipefail

export LC_NUMERIC=C
export LC_COLLATE=C

if (( BASH_VERSINFO[0] < 4 )); then
    echo "[ERROR] Bash 4.0+ is required (detected: ${BASH_VERSION})." >&2
    exit 1
fi

# ==============================================================================
# CONSTANTS & BRANDING
# ==============================================================================
readonly SCRIPT_NAME="pull_backup.sh"
readonly SCRIPT_VERSION="2.0.0"
readonly WATERMARK_LINE="Oktanetflow | Copyright © 2026 Oktanetflow"
readonly BRAND_HEADER="${WATERMARK_LINE}\nDocs & Lab: https://oktanetflow.vercel.app/"
readonly TUI_BACKTITLE="Oktanetflow Proxmox Backup Pull Engine v${SCRIPT_VERSION} | Copyright © 2026 Oktanetflow | https://oktanetflow.vercel.app/"

# Default Configuration
REMOTE_HOST="${REMOTE_HOST:-}"
REMOTE_PORT="${REMOTE_PORT:-22}"
REMOTE_USER="${REMOTE_USER:-root}"
SSH_IDENTITY="${SSH_IDENTITY:-}"
REMOTE_DIR="${REMOTE_DIR:-/var/lib/vz/dump}"
LOCAL_DIR="${LOCAL_DIR:-/var/lib/vz/dump}"
TARGET_DATE="${TARGET_DATE:-}"
VMID_FILTER="${VMID_FILTER:-}"
BWLIMIT_MIB="${BWLIMIT_MIB:-0}"        # 0 = unlimited (converted to KiB/s for rsync)
PARALLEL_JOBS="${PARALLEL_JOBS:-1}"    # 1 = sequential, 2-4 = WAN multi-stream boost
MAX_RETRIES="${MAX_RETRIES:-2}"        # Auto-resume attempts on transient network drop
INCLUDE_META=1                         # Also pull matching .notes & .log files
DRY_RUN=0
AUTO_YES=0

CLI_HOST_SET=0
CLI_PORT_SET=0
CLI_USER_SET=0
CLI_RDIR_SET=0
CLI_LDIR_SET=0
CLI_DATE_SET=0
CLI_VMID_SET=0
CLI_TUNE_SET=0

# ANSI Colors (all colors explicitly declared for strict `set -u` safety)
readonly BOLD='\033[1m'
readonly DIM='\033[2m'
readonly NC='\033[0m'
readonly BLUE='\033[0;34m'
readonly CYAN='\033[0;36m'
readonly GREEN='\033[0;32m'
readonly YELLOW='\033[1;33m'
readonly RED='\033[0;31m'

# Runtime State
TUI_BIN=""
TERM_ROWS=24
TERM_COLS=80
TUI_H=20
TUI_W=76
TUI_LIST_H=11
WORK_DIR=""
SSH_CTRL_SOCK=""
SSH_CTRL_ACTIVE=0
FAST_CIPHER=""
RSYNC_PROGRESS_OPT="-P"
LOG_FILE=""

declare -a REMOTE_RECORDS=()       # "vmid<TAB>date<TAB>time<TAB>size<TAB>ext<TAB>filename"
declare -A DATE_COUNTS=()
declare -A DATE_BYTES=()
declare -a SORTED_DATES=()
declare -a MATCHED_FILES=()        # Relative filenames selected for transfer
declare -a MATCHED_SIZES=()
TOTAL_MATCH_BYTES=0
REMOTE_INDEX_OK=0

# ==============================================================================
# CLEANUP & HELP
# ==============================================================================
cleanup() {
    if (( SSH_CTRL_ACTIVE == 1 )) && [[ -n "${SSH_CTRL_SOCK}" && -S "${SSH_CTRL_SOCK}" ]]; then
        ssh -S "${SSH_CTRL_SOCK}" -O exit "${REMOTE_USER}@${REMOTE_HOST}" >/dev/null 2>&1 || true
    fi
    if [[ -n "${WORK_DIR}" && -d "${WORK_DIR}" ]]; then
        rm -rf "${WORK_DIR}"
    fi
}
trap cleanup EXIT

show_help() {
    cat <<EOF
${WATERMARK_LINE}
Website: https://oktanetflow.vercel.app/

Usage:
  bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/${SCRIPT_NAME} | tr -d '\r')
  ./${SCRIPT_NAME} [OPTIONS]

Connection Options:
  -H, --host <HOST>          Remote source hostname or IPv4 address
  -P, --port <PORT>          Remote SSH port (default: 22)
  -u, --user <USER>          Remote SSH username (default: root)
  -i, --identity <KEY>       Path to SSH private key file
      --remote-dir <PATH>    Remote backup dump directory (default: /var/lib/vz/dump)
      --local-dir <PATH>     Local destination directory (default: /var/lib/vz/dump)

Filter Options:
      --date <YYYY_MM_DD>    Date filter (accepts YYYY_MM_DD, YYYY-MM-DD, or ALL)
      --vmids <SPEC>         VMID filter: single (100), list (100,102), range (100-105), or ALL
      --no-meta              Skip .notes and .log metadata files (pull archives only)

Performance & Reliability Options:
      --bwlimit <MiB/s>      Transfer bandwidth cap in MiB/s (0 = unlimited)
  -j, --jobs <N>             Parallel rsync streams (1 = sequential [default], 2-4 = WAN boost)
      --retries <N>          Auto-resume retry attempts on drop (default: 2)
      --dry-run              Preview transfer plan without downloading files
      --yes                  Skip final confirmation screen
  -h, --help                 Show this help message
EOF
}

parse_args() {
    while [[ $# -gt 0 ]]; do
        case "$1" in
            -H|--host)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                REMOTE_HOST="$2"; CLI_HOST_SET=1; shift 2 ;;
            -P|--port)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                [[ "$2" =~ ^[0-9]+$ ]] || { echo "[ERROR] Invalid port: $2" >&2; exit 2; }
                REMOTE_PORT="$2"; CLI_PORT_SET=1; shift 2 ;;
            -u|--user)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                REMOTE_USER="$2"; CLI_USER_SET=1; shift 2 ;;
            -i|--identity)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                SSH_IDENTITY="$2"; shift 2 ;;
            --remote-dir)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                REMOTE_DIR="${2%/}"; CLI_RDIR_SET=1; shift 2 ;;
            --local-dir)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                LOCAL_DIR="${2%/}"; CLI_LDIR_SET=1; shift 2 ;;
            --date)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                TARGET_DATE="$2"; CLI_DATE_SET=1; shift 2 ;;
            --vmids)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                VMID_FILTER="$2"; CLI_VMID_SET=1; shift 2 ;;
            --no-meta)
                INCLUDE_META=0; shift ;;
            --bwlimit)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                [[ "$2" =~ ^[0-9]+$ ]] || { echo "[ERROR] --bwlimit must be an integer (MiB/s)." >&2; exit 2; }
                BWLIMIT_MIB="$2"; CLI_TUNE_SET=1; shift 2 ;;
            -j|--jobs)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                [[ "$2" =~ ^[1-9][0-9]*$ ]] || { echo "[ERROR] --jobs must be >= 1." >&2; exit 2; }
                PARALLEL_JOBS="$2"; CLI_TUNE_SET=1; shift 2 ;;
            --retries)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                [[ "$2" =~ ^[0-9]+$ ]] || { echo "[ERROR] --retries must be >= 0." >&2; exit 2; }
                MAX_RETRIES="$2"; shift 2 ;;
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
# LOGGING & FORMATTING HELPERS
# ==============================================================================
init_logging() {
    if [[ -w "/var/log" ]]; then
        LOG_FILE="/var/log/pve-pull-backup-$(date '+%Y%m%d-%H%M%S').log"
    elif [[ -w "/tmp" ]]; then
        LOG_FILE="/tmp/pve-pull-backup-$(date '+%Y%m%d-%H%M%S').log"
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
    (( TUI_W < 74 )) && TUI_W=74
    (( TUI_W > 112 )) && TUI_W=112
    TUI_LIST_H=$(( TUI_H - 9 ))
    (( TUI_LIST_H < 6 )) && TUI_LIST_H=6
}

tui_msgbox() {
    local title="$1" text="$2"
    if [[ "${TUI_BIN}" == "whiptail" || "${TUI_BIN}" == "dialog" ]]; then
        "${TUI_BIN}" --backtitle "${TUI_BACKTITLE}" --title "${title}" \
            --msgbox "${text}" 18 "${TUI_W}" </dev/tty >/dev/tty 2>&1 || true
    else
        echo -e "\n${BOLD}${CYAN}=== ${title} ===${NC}\n${text}\n" >/dev/tty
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
            --inputbox "${prompt}" 14 "${TUI_W}" "${default_val}" \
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
    local title="$1" prompt="$2"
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
            printf '  [%2d] %-12s %-4s %s\n' "${idx}" "${items[i]}" "[${items[i+2]}]" "${items[i+1]}" >/dev/tty
            tags+=("${items[i]}")
            (( ++idx ))
        done
        local picks=""
        read -r -p "Enter comma-separated numbers, 'all', or 'q': " picks </dev/tty || return 1
        [[ "${picks,,}" == "q" ]] && return 1
        [[ "${picks,,}" == "all" ]] && { echo "ALL"; return 0; }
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
# SSH MULTIPLEXING & TRANSPORT OPTIMIZATION
# ==============================================================================
detect_transport_tuning() {
    # Prefer hardware-accelerated AES-GCM cipher when supported by local OpenSSH
    if ssh -Q cipher 2>/dev/null | grep -qx 'aes128-gcm@openssh.com'; then
        FAST_CIPHER="aes128-gcm@openssh.com"
    elif ssh -Q cipher 2>/dev/null | grep -qx 'chacha20-poly1305@openssh.com'; then
        FAST_CIPHER="chacha20-poly1305@openssh.com"
    else
        FAST_CIPHER=""
    fi

    # Detect rsync --info=progress2 support (rsync >= 3.1.0)
    if rsync --help 2>&1 | grep -q -- '--info='; then
        RSYNC_PROGRESS_OPT="--info=progress2"
    else
        RSYNC_PROGRESS_OPT="-P"
    fi
}

build_ssh_opts_array() {
    SSH_OPTS=(
        -p "${REMOTE_PORT}"
        -o "Compression=no"
        -o "ServerAliveInterval=30"
        -o "ServerAliveCountMax=6"
        -o "ConnectTimeout=12"
    )
    [[ -n "${FAST_CIPHER}" ]] && SSH_OPTS+=(-c "${FAST_CIPHER}")
    [[ -n "${SSH_IDENTITY}" ]] && SSH_OPTS+=(-i "${SSH_IDENTITY}")
    if (( SSH_CTRL_ACTIVE == 1 )) && [[ -n "${SSH_CTRL_SOCK}" ]]; then
        SSH_OPTS+=(-o "ControlMaster=auto" -o "ControlPath=${SSH_CTRL_SOCK}" -o "ControlPersist=10m")
    fi
}

# Open a SINGLE multiplexed SSH session (user authenticates once for scan + all rsync transfers)
open_ssh_control_session() {
    SSH_CTRL_SOCK="${WORK_DIR}/ssh_ctrl.sock"
    local -a base_opts=(
        -p "${REMOTE_PORT}"
        -o "Compression=no"
        -o "ServerAliveInterval=30"
        -o "ServerAliveCountMax=6"
        -o "ConnectTimeout=12"
        -o "ControlMaster=yes"
        -o "ControlPath=${SSH_CTRL_SOCK}"
        -o "ControlPersist=10m"
    )
    [[ -n "${FAST_CIPHER}" ]] && base_opts+=(-c "${FAST_CIPHER}")
    [[ -n "${SSH_IDENTITY}" ]] && base_opts+=(-i "${SSH_IDENTITY}")

    if [[ "${TUI_BIN}" != "none" ]]; then
        echo -e "${CYAN}[*] Establishing multiplexed SSH session to ${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_PORT}...${NC}" >/dev/tty
    fi
    if ssh -fN "${base_opts[@]}" "${REMOTE_USER}@${REMOTE_HOST}"; then
        SSH_CTRL_ACTIVE=1
        return 0
    fi
    return 1
}

# Single-pass remote backup indexer over multiplexed SSH (1 remote find+awk, zero per-file overhead)
index_remote_backups() {
    REMOTE_RECORDS=()
    DATE_COUNTS=()
    DATE_BYTES=()
    SORTED_DATES=()
    REMOTE_INDEX_OK=0

    build_ssh_opts_array
    local rdir_q
    printf -v rdir_q '%q' "${REMOTE_DIR}"

    local record
    while IFS= read -r record; do
        [[ -n "${record}" ]] && REMOTE_RECORDS+=("${record}")
    done < <(
        ssh "${SSH_OPTS[@]}" "${REMOTE_USER}@${REMOTE_HOST}" \
            "find ${rdir_q} -maxdepth 1 -type f -name 'vzdump-*' -printf '%s\t%f\n' 2>/dev/null" \
        | awk -F'\t' '
            {
                sz = $1; fn = $2
                if (match(fn, /^vzdump-(qemu|lxc)-([0-9]+)-([0-9]{4}_[0-9]{2}_[0-9]{2})-([0-9]{2}_[0-9]{2}_[0-9]{2})\.(vma|tar)(\.[a-z0-9]+)?$/)) {
                    split(fn, p, "-")
                    vmid = p[3]; dt = p[4]; rest = p[5]
                    dot = index(rest, ".")
                    tm = substr(rest, 1, dot - 1)
                    ext = substr(rest, dot + 1)
                    gsub(/_/, ":", tm)
                    printf "%s\t%s\t%s\t%s\t%s\t%s\n", vmid, dt, tm, sz, ext, fn
                }
            }
        ' \
        | sort -t$'\t' -k1,1n -k2,2r -k3,3r
    )

    if (( ${#REMOTE_RECORDS[@]} == 0 )); then
        return 1
    fi

    local vmid dt tm sz ext fn
    for record in "${REMOTE_RECORDS[@]}"; do
        IFS=$'\t' read -r vmid dt tm sz ext fn <<< "${record}"
        DATE_COUNTS["${dt}"]=$(( ${DATE_COUNTS["${dt}"]:-0} + 1 ))
        DATE_BYTES["${dt}"]=$(( ${DATE_BYTES["${dt}"]:-0} + sz ))
    done

    while IFS= read -r dt; do
        [[ -n "${dt}" ]] && SORTED_DATES+=("${dt}")
    done < <(printf '%s\n' "${!DATE_COUNTS[@]}" | sort -r)

    REMOTE_INDEX_OK=1
    return 0
}

# ==============================================================================
# VMID EXPANSION & FILTERING
# ==============================================================================
expand_vmids() {
    local raw="${1// /}"
    if [[ -z "${raw}" || "${raw}" == "*" || "${raw,,}" == "all" ]]; then
        echo "ALL"
        return 0
    fi

    local -a parsed_ids=()
    local -a segments=()
    local item start end id
    IFS=',' read -ra segments <<< "${raw}"

    for item in "${segments[@]}"; do
        if [[ "${item}" =~ ^([0-9]+)-([0-9]+)$ ]]; then
            start="${BASH_REMATCH[1]}"
            end="${BASH_REMATCH[2]}"
            if (( start <= end )); then
                for (( id = start; id <= end; id++ )); do parsed_ids+=("${id}"); done
            else
                for (( id = start; id >= end; id-- )); do parsed_ids+=("${id}"); done
            fi
        elif [[ "${item}" =~ ^[0-9]+$ ]]; then
            parsed_ids+=("${item}")
        fi
    done

    if (( ${#parsed_ids[@]} > 0 )); then
        printf '%s\n' "${parsed_ids[@]}" | sort -nu | paste -sd' ' -
    else
        echo "ALL"
    fi
}

normalize_date_token() {
    local raw="${1// /}"
    if [[ -z "${raw}" || "${raw}" == "*" || "${raw,,}" == "all" ]]; then
        echo ""
        return 0
    fi
    # Auto-normalize YYYY-MM-DD -> YYYY_MM_DD (Proxmox vzdump format)
    printf '%s' "${raw//-/_}"
}

# ==============================================================================
# FAST PRE-FLIGHT TCP REACHABILITY CHECK (Avoids 46s+ of doomed SSH timeouts)
# ==============================================================================
check_tcp_reachable() {
    local host="$1"
    local port="$2"
    local wait_sec="${3:-3}"

    # Optional bypass for ProxyJump / SSH config aliases / local mock tests
    if [[ "${PVE_PULL_SKIP_TCP_CHECK:-0}" == "1" ]]; then
        return 0
    fi

    if command -v timeout >/dev/null 2>&1; then
        timeout "${wait_sec}" bash -c "exec 3<>/dev/tcp/${host}/${port}" >/dev/null 2>&1
        return $?
    elif command -v nc >/dev/null 2>&1; then
        nc -z -w "${wait_sec}" "${host}" "${port}" >/dev/null 2>&1
        return $?
    fi
    return 0
}

# ==============================================================================
# INTERACTIVE TUI STEPS
# ==============================================================================
collect_connection_inputs() {
    while true; do
        if (( CLI_HOST_SET == 0 )); then
            local host_in=""
            host_in=$(tui_inputbox "Step 1/5: Remote Source Host" \
                "Enter Remote Proxmox Hostname or IPv4 (supports host:port, e.g. 10.0.0.10 or 10.0.0.10:2222):" \
                "${REMOTE_HOST:-10.0.0.10}") || { echo -e "${YELLOW}[*] Cancelled by user.${NC}"; exit 0; }
            host_in="${host_in// /}"
            [[ -z "${host_in}" ]] && continue

            # Support host:port shorthand automatically
            if [[ "${host_in}" =~ ^([^:]+):([0-9]+)$ ]]; then
                REMOTE_HOST="${BASH_REMATCH[1]}"
                REMOTE_PORT="${BASH_REMATCH[2]}"
                CLI_PORT_SET=1
            else
                REMOTE_HOST="${host_in}"
            fi
        fi

        if (( CLI_PORT_SET == 0 && AUTO_YES == 0 )); then
            local port_in=""
            port_in=$(tui_inputbox "Step 1b/5: Remote SSH Port" \
                "Enter SSH port on ${REMOTE_HOST}:" \
                "${REMOTE_PORT}") || { echo -e "${YELLOW}[*] Cancelled by user.${NC}"; exit 0; }
            port_in="${port_in// /}"
            if [[ "${port_in}" =~ ^[0-9]+$ ]] && (( 10#${port_in} >= 1 && 10#${port_in} <= 65535 )); then
                REMOTE_PORT="${port_in}"
            else
                tui_msgbox "Invalid SSH Port" "Port must be an integer between 1 and 65535."
                continue
            fi
        fi

        # Fast 3-second TCP probe before waiting on SSH ControlMaster / rsync retries
        if check_tcp_reachable "${REMOTE_HOST}" "${REMOTE_PORT}" 3; then
            break
        fi

        if (( AUTO_YES == 1 )) || [[ "${TUI_BIN}" == "none" ]]; then
            echo -e "${RED}[ERROR] TCP connection to ${REMOTE_HOST}:${REMOTE_PORT} timed out (3s).${NC}" >&2
            echo -e "${YELLOW}[HINT] Check network routing/VLAN, remote firewall (ufw/pve-firewall), or SSH port (-P <PORT>).${NC}" >&2
            exit 255
        fi

        if tui_yesno "Remote Host Unreachable (${REMOTE_HOST}:${REMOTE_PORT})" \
            "TCP connection to ${REMOTE_HOST} port ${REMOTE_PORT} timed out after 3 seconds.\n\nPossible causes:\n  - Wrong IP address or custom SSH port\n  - Firewall / VLAN / routing blocking port ${REMOTE_PORT}\n  - Remote server is down or sshd is stopped\n\nSelect YES to edit Host/Port and retry, or NO to abort."; then
            CLI_HOST_SET=0
            CLI_PORT_SET=0
            continue
        else
            echo -e "${YELLOW}[*] Aborted: ${REMOTE_HOST}:${REMOTE_PORT} unreachable.${NC}"
            exit 255
        fi
    done

    if (( CLI_USER_SET == 0 && AUTO_YES == 0 )); then
        REMOTE_USER=$(tui_inputbox "Step 2/5: Remote SSH User" \
            "Enter SSH username on ${REMOTE_HOST} (port ${REMOTE_PORT}):" \
            "${REMOTE_USER}") || { echo -e "${YELLOW}[*] Cancelled by user.${NC}"; exit 0; }
        REMOTE_USER="${REMOTE_USER// /}"
    fi

    if (( CLI_RDIR_SET == 0 && AUTO_YES == 0 )); then
        REMOTE_DIR=$(tui_inputbox "Step 3/5: Remote Source Directory" \
            "Enter remote Proxmox backup directory path on ${REMOTE_HOST}:" \
            "${REMOTE_DIR}") || { echo -e "${YELLOW}[*] Cancelled by user.${NC}"; exit 0; }
        REMOTE_DIR="${REMOTE_DIR%/}"
    fi

    if (( CLI_LDIR_SET == 0 && AUTO_YES == 0 )); then
        LOCAL_DIR=$(tui_inputbox "Step 4/5: Local Destination Directory" \
            "Enter local storage path where pulled backups will be saved:" \
            "${LOCAL_DIR}") || { echo -e "${YELLOW}[*] Cancelled by user.${NC}"; exit 0; }
        LOCAL_DIR="${LOCAL_DIR%/}"
    fi
}

collect_date_and_vmid_filters() {
    # Date Selection (Dynamic menu if remote index succeeded, else inputbox)
    if (( CLI_DATE_SET == 0 )); then
        if (( REMOTE_INDEX_OK == 1 && ${#SORTED_DATES[@]} > 0 )); then
            local -a date_menu=()
            local dt sz_fmt
            for dt in "${SORTED_DATES[@]}"; do
                sz_fmt=$(format_bytes "${DATE_BYTES["${dt}"]}")
                date_menu+=("${dt}" "$(printf '%3d archive(s) | %s' "${DATE_COUNTS["${dt}"]}" "${sz_fmt}")")
            done
            date_menu+=("ALL"    "Pull ALL dates (${#REMOTE_RECORDS[@]} total archives)")
            date_menu+=("CUSTOM" "Enter custom date filter (YYYY_MM_DD)...")

            local dchoice
            dchoice=$(tui_menu "Step 5a/5: Select Remote Backup Date" \
                "Indexed ${#REMOTE_RECORDS[@]} archive(s) on ${REMOTE_HOST}:${REMOTE_DIR}\nSelect backup date to pull:" \
                "${date_menu[@]}") || { echo -e "${YELLOW}[*] Cancelled by user.${NC}"; exit 0; }

            if [[ "${dchoice}" == "CUSTOM" ]]; then
                dchoice=$(tui_inputbox "Custom Date Filter" \
                    "Enter date (e.g., $(date '+%Y_%m_%d') or YYYY-MM-DD). Leave blank for ALL:" \
                    "${SORTED_DATES[0]}") || { echo -e "${YELLOW}[*] Cancelled by user.${NC}"; exit 0; }
            fi
            TARGET_DATE="${dchoice}"
        else
            local today_ex
            today_ex=$(date '+%Y_%m_%d')
            TARGET_DATE=$(tui_inputbox "Step 5a/5: Target Date Filter" \
                "Enter date filter (e.g., ${today_ex} or 2026-11-09).\nLeave blank or '*' to pull ALL dates:" \
                "${today_ex}") || { echo -e "${YELLOW}[*] Cancelled by user.${NC}"; exit 0; }
        fi
    fi

    DATE_TOKEN=$(normalize_date_token "${TARGET_DATE}")

    # VMID Selection (Dynamic checklist if remote index succeeded, else range/list inputbox)
    if (( CLI_VMID_SET == 0 )); then
        if (( REMOTE_INDEX_OK == 1 )); then
            local -A vmid_bytes=()
            local -A vmid_cnt=()
            local -a unique_vmids=()
            local rec vid dt tm sz ext fn

            for rec in "${REMOTE_RECORDS[@]}"; do
                IFS=$'\t' read -r vid dt tm sz ext fn <<< "${rec}"
                if [[ -z "${DATE_TOKEN}" || "${dt}" == "${DATE_TOKEN}"* ]]; then
                    if [[ -z "${vmid_cnt["${vid}"]:-}" ]]; then
                        unique_vmids+=("${vid}")
                    fi
                    vmid_cnt["${vid}"]=$(( ${vmid_cnt["${vid}"]:-0} + 1 ))
                    vmid_bytes["${vid}"]=$(( ${vmid_bytes["${vid}"]:-0} + sz ))
                fi
            done

            if (( ${#unique_vmids[@]} > 0 )); then
                local -a vm_items=()
                vm_items+=("ALL"    "Pull ALL ${#unique_vmids[@]} matching VMID(s) for date '${DATE_TOKEN:-ALL}'" "ON")
                vm_items+=("CUSTOM" "Enter manual VMID list / range (e.g., 100,102-105,200)..." "OFF")
                local sz_f
                for vid in "${unique_vmids[@]}"; do
                    sz_f=$(format_bytes "${vmid_bytes["${vid}"]}")
                    vm_items+=("${vid}" "$(printf '%2d archive(s) | %s' "${vmid_cnt["${vid}"]}" "${sz_f}")" "OFF")
                done

                local raw_sel
                raw_sel=$(tui_checklist "Step 5b/5: Select VMID(s) to Pull" \
                    "Use [SPACE] to toggle VMIDs (or keep ALL selected), then press [ENTER]:" \
                    "${vm_items[@]}") || { echo -e "${YELLOW}[*] Cancelled by user.${NC}"; exit 0; }

                local want_all=0 want_custom=0 line
                local -a picked=()
                while IFS= read -r line; do
                    line="${line%\"}"
                    line="${line#\"}"
                    [[ -n "${line}" ]] || continue
                    case "${line}" in
                        ALL)    want_all=1 ;;
                        CUSTOM) want_custom=1 ;;
                        *)      [[ "${line}" =~ ^[0-9]+$ ]] && picked+=("${line}") ;;
                    esac
                done <<< "${raw_sel}"

                if (( want_custom == 1 )); then
                    VMID_FILTER=$(tui_inputbox "Custom VMID Filter" \
                        "Specify VMIDs (single: 100 | list: 100,102 | range: 100-105 | blank: ALL):" \
                        "") || { echo -e "${YELLOW}[*] Cancelled by user.${NC}"; exit 0; }
                elif (( want_all == 1 && ${#picked[@]} == 0 )); then
                    VMID_FILTER="ALL"
                elif (( ${#picked[@]} > 0 )); then
                    VMID_FILTER=$(IFS=','; echo "${picked[*]}")
                else
                    VMID_FILTER="ALL"
                fi
            else
                tui_msgbox "No Matching Remote Archives" \
                    "No remote vzdump archives matched date '${DATE_TOKEN}' in ${REMOTE_DIR}.\nYou can still specify a custom filter or cancel at confirmation."
                VMID_FILTER="ALL"
            fi
        else
            VMID_FILTER=$(tui_inputbox "Step 5b/5: VM / CT ID Filter" \
                "Specify VMID filter:\n- Single: 100 | List: 100,102,105 | Range: 100-105 | Mixed: 100,102-105,200\nLeave blank or '*' for ALL IDs:" \
                "") || { echo -e "${YELLOW}[*] Cancelled by user.${NC}"; exit 0; }
        fi
    fi

    RESOLVED_VMIDS=$(expand_vmids "${VMID_FILTER}")
}

select_transfer_tuning() {
    if (( AUTO_YES == 1 || CLI_TUNE_SET == 1 || DRY_RUN == 1 )); then
        return 0
    fi

    local tchoice
    tchoice=$(tui_menu "Transfer Performance Profile" \
        "Select rsync/SSH transfer profile (all modes use safe .rsync-partial resume & no double-compression):" \
        "STANDARD" "Recommended LAN — 1 Stream | Unlimited BW | Hardware AES-GCM Cipher" \
        "WAN_FAST" "High-Latency WAN — 3 Parallel Streams | Unlimited BW | Auto-Resume" \
        "THROTTLE" "Bandwidth Capped — Set MiB/s limit to protect live network/storage" \
        "DRYRUN"   "Dry-Run Preview  — List matching files without downloading") \
        || { echo -e "${YELLOW}[*] Cancelled by user.${NC}"; exit 0; }

    case "${tchoice}" in
        STANDARD)
            PARALLEL_JOBS=1; BWLIMIT_MIB=0 ;;
        WAN_FAST)
            PARALLEL_JOBS=3; BWLIMIT_MIB=0 ;;
        THROTTLE)
            local bw_in
            bw_in=$(tui_inputbox "Bandwidth Limit (MiB/s)" \
                "Enter maximum transfer speed in MiB/s (0 = unlimited, e.g. 50):" \
                "50") || { echo -e "${YELLOW}[*] Cancelled by user.${NC}"; exit 0; }
            [[ "${bw_in}" =~ ^[0-9]+$ ]] && BWLIMIT_MIB="${bw_in}" || BWLIMIT_MIB=50
            ;;
        DRYRUN)
            DRY_RUN=1 ;;
    esac
}

# ==============================================================================
# PRE-FLIGHT FILE MATCHING & DISK SPACE CHECK
# ==============================================================================
compute_matched_files() {
    MATCHED_FILES=()
    MATCHED_SIZES=()
    TOTAL_MATCH_BYTES=0

    if (( REMOTE_INDEX_OK == 0 )); then
        return 0
    fi

    local -A allowed_vmids=()
    local v
    if [[ "${RESOLVED_VMIDS}" != "ALL" ]]; then
        for v in ${RESOLVED_VMIDS}; do
            allowed_vmids["${v}"]=1
        done
    fi

    local rec vid dt tm sz ext fn
    for rec in "${REMOTE_RECORDS[@]}"; do
        IFS=$'\t' read -r vid dt tm sz ext fn <<< "${rec}"
        if [[ -n "${DATE_TOKEN}" && "${dt}" != "${DATE_TOKEN}"* ]]; then
            continue
        fi
        if [[ "${RESOLVED_VMIDS}" != "ALL" && -z "${allowed_vmids["${vid}"]:-}" ]]; then
            continue
        fi
        MATCHED_FILES+=("${fn}")
        MATCHED_SIZES+=("${sz}")
        TOTAL_MATCH_BYTES=$(( TOTAL_MATCH_BYTES + sz ))
    done
}

get_local_free_bytes() {
    local check_dir="${LOCAL_DIR}"
    while [[ ! -d "${check_dir}" && "${check_dir}" != "/" && -n "${check_dir}" ]]; do
        check_dir="${check_dir%/*}"
        [[ -z "${check_dir}" ]] && check_dir="/"
    done
    df -PB1 "${check_dir}" 2>/dev/null | awk 'NR==2 { print $4 }' || echo "0"
}

# ==============================================================================
# RSYNC EXECUTION ENGINE (Sequential or Parallel + Auto-Resume)
# ==============================================================================
run_rsync_with_retries() {
    local -a cmd=("$@")
    local attempt=0 rc=0

    while (( attempt <= MAX_RETRIES )); do
        if (( attempt > 0 )); then
            # Avoid blind retry loops if the remote SSH port is completely unreachable
            if ! check_tcp_reachable "${REMOTE_HOST}" "${REMOTE_PORT}" 3; then
                log_msg "${RED}[ABORT RETRY] Remote ${REMOTE_HOST}:${REMOTE_PORT} is unreachable (TCP timeout). Stopping retries.${NC}"
                return "${rc}"
            fi
            log_msg "${YELLOW}[RETRY ${attempt}/${MAX_RETRIES}] Resuming interrupted rsync transfer in 5s...${NC}"
            sleep 5
        fi
        if "${cmd[@]}"; then
            return 0
        else
            rc=$?
            if (( attempt < MAX_RETRIES )); then
                (( ++attempt ))
                continue
            fi
            return "${rc}"
        fi
    done
    return "${rc}"
}

execute_pull() {
    mkdir -p "${LOCAL_DIR}"
    build_ssh_opts_array

    local ssh_cmd="ssh"
    local opt
    for opt in "${SSH_OPTS[@]}"; do
        ssh_cmd+=" $(printf '%q' "${opt}")"
    done

    local bwlimit_kib=$(( BWLIMIT_MIB * 1024 ))
    local -a common_rsync_opts=(
        -ah
        --whole-file
        --partial
        --partial-dir=".rsync-partial"
        --skip-compress="zst/gz/lzo/lz4/xz/bz2/vma"
        -e "${ssh_cmd}"
    )
    (( bwlimit_kib > 0 )) && common_rsync_opts+=(--bwlimit="${bwlimit_kib}")
    (( DRY_RUN == 1 )) && common_rsync_opts+=(--dry-run --itemize-changes)

    # Parallel Multi-Stream Mode (when >1 job and remote index produced concrete file list)
    if (( PARALLEL_JOBS > 1 && REMOTE_INDEX_OK == 1 && ${#MATCHED_FILES[@]} > 1 && DRY_RUN == 0 )); then
        log_msg "${CYAN}[*] Launching ${PARALLEL_JOBS} parallel rsync streams across ${#MATCHED_FILES[@]} archive(s)...${NC}"
        local active=0 idx=0 fail_flag=0
        local fn base_stem
        for fn in "${MATCHED_FILES[@]}"; do
            local -a file_filters=(--include="${fn}")
            if (( INCLUDE_META == 1 )); then
                # Include matching .log and .notes files for the same archive
                base_stem="${fn%.vma*}"
                base_stem="${base_stem%.tar*}"
                file_filters+=(--include="${fn}.notes" --include="${base_stem}.log")
            fi
            file_filters+=(--exclude="*")

            (
                log_msg "[$(date '+%H:%M:%S')] [STREAM] Pulling ${fn}..."
                if run_rsync_with_retries rsync "${common_rsync_opts[@]}" \
                    "${file_filters[@]}" \
                    "${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_DIR}/" \
                    "${LOCAL_DIR}/"; then
                    log_msg "[$(date '+%H:%M:%S')] ${GREEN}[DONE]${NC} ${fn}"
                else
                    log_msg "[$(date '+%H:%M:%S')] ${RED}[FAILED]${NC} ${fn}"
                    exit 1
                fi
            ) &

            (( ++active ))
            (( ++idx ))
            if (( active >= PARALLEL_JOBS )); then
                if (( BASH_VERSINFO[0] > 4 || (BASH_VERSINFO[0] == 4 && BASH_VERSINFO[1] >= 3) )); then
                    wait -n || fail_flag=1
                    (( --active ))
                else
                    wait || fail_flag=1
                    active=0
                fi
            fi
        done
        wait || fail_flag=1
        return "${fail_flag}"
    fi

    # Standard Single-Stream Mode (with live overall progress2)
    local -a rsync_filters=()
    local date_subpattern="*"
    [[ -n "${DATE_TOKEN}" ]] && date_subpattern="*${DATE_TOKEN}*"

    if [[ "${RESOLVED_VMIDS}" == "ALL" ]]; then
        if (( INCLUDE_META == 1 )); then
            rsync_filters+=(--include="vzdump-*-${date_subpattern}")
        else
            rsync_filters+=(--include="vzdump-*-${date_subpattern}.vma*" --include="vzdump-*-${date_subpattern}.tar*")
        fi
    else
        local vmid
        for vmid in ${RESOLVED_VMIDS}; do
            if (( INCLUDE_META == 1 )); then
                rsync_filters+=(--include="vzdump-*-${vmid}-${date_subpattern}")
            else
                rsync_filters+=(--include="vzdump-*-${vmid}-${date_subpattern}.vma*" --include="vzdump-*-${vmid}-${date_subpattern}.tar*")
            fi
        done
    fi
    rsync_filters+=(--exclude="*")

    run_rsync_with_retries rsync "${common_rsync_opts[@]}" "${RSYNC_PROGRESS_OPT}" \
        "${rsync_filters[@]}" \
        "${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_DIR}/" \
        "${LOCAL_DIR}/"
}

# ==============================================================================
# MAIN ENTRYPOINT
# ==============================================================================
main() {
    parse_args "$@"

    local cmd
    for cmd in rsync ssh awk; do
        if ! command -v "${cmd}" >/dev/null 2>&1; then
            echo -e "${RED}[ERROR] Required command not found: ${cmd}${NC}" >&2
            exit 127
        fi
    done

    WORK_DIR=$(mktemp -d)
    init_logging
    detect_tui
    detect_transport_tuning

    if [[ "${TUI_BIN}" == "none" && ( "${CLI_HOST_SET}" -eq 0 || "${AUTO_YES}" -eq 0 ) ]]; then
        echo -e "${RED}[ERROR] Controlling terminal (/dev/tty) is required for interactive mode.${NC}" >&2
        echo "Hint: Pass --host <IP>, --date <YYYY_MM_DD|ALL>, --vmids <IDS|ALL>, and --yes for CLI mode." >&2
        exit 1
    fi

    # 1. Connection & Path Inputs
    collect_connection_inputs

    # 2. Open multiplexed SSH session & fast-index remote dump directory
    if open_ssh_control_session; then
        index_remote_backups || true
    else
        echo -e "${YELLOW}[WARN] Could not establish SSH ControlMaster session; falling back to direct rsync mode.${NC}" >&2
    fi

    # 3. Date & VMID Filter Selection
    collect_date_and_vmid_filters

    # 4. Performance Profile Selection
    select_transfer_tuning

    # 5. Pre-Flight Match & Local Disk Space Verification
    compute_matched_files
    local free_bytes free_fmt match_fmt space_warn=""
    free_bytes=$(get_local_free_bytes)
    free_fmt=$(format_bytes "${free_bytes}")
    match_fmt=$( (( REMOTE_INDEX_OK == 1 )) && format_bytes "${TOTAL_MATCH_BYTES}" || echo "Dynamic (Remote Unindexed)" )

    if (( REMOTE_INDEX_OK == 1 && free_bytes > 0 && TOTAL_MATCH_BYTES > free_bytes )); then
        space_warn="\nWARNING: Selected backups (${match_fmt}) EXCEED local free space (${free_fmt})!"
    fi

    local bw_label mode_label
    bw_label=$( (( BWLIMIT_MIB > 0 )) && echo "${BWLIMIT_MIB} MiB/s ($(( BWLIMIT_MIB * 1024 )) KiB/s)" || echo "Unlimited" )
    mode_label=$( (( DRY_RUN == 1 )) && echo "DRY-RUN (Preview Only)" || echo "LIVE TRANSFER" )

    if (( AUTO_YES == 0 )); then
        local summary_msg
        summary_msg=$(printf '%s\n' \
            "Mode             : ${mode_label}" \
            "Source           : ${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_DIR}/ (SSH:${REMOTE_PORT})" \
            "Destination      : ${LOCAL_DIR}/ (${free_fmt} free)" \
            "Date Filter      : ${DATE_TOKEN:-"(ALL DATES)"}" \
            "VMID Filter      : ${RESOLVED_VMIDS}" \
            "Matched Archives : $( (( REMOTE_INDEX_OK == 1 )) && echo "${#MATCHED_FILES[@]} file(s) | ${match_fmt}" || echo "Evaluated by rsync" )" \
            "Transport Tuning : Streams=${PARALLEL_JOBS} | BW=${bw_label} | Cipher=${FAST_CIPHER:-default} | Retries=${MAX_RETRIES}" \
            "Resume Safety    : --partial-dir=.rsync-partial (no half-written archives in dump)${space_warn}" \
            "" \
            "Start rsync backup pull now?")

        if ! tui_yesno "Confirm Backup Pull Operation" "${summary_msg}"; then
            echo -e "${YELLOW}[*] Backup transfer cancelled by user.${NC}"
            exit 0
        fi
    fi

    # 6. Execute Transfer with Timing & Throughput Telemetry
    [[ -t 1 ]] && clear || true
    log_msg "${BOLD}${BLUE}============================================================================${NC}"
    log_msg "${BOLD}${CYAN}        OKTANETFLOW PROXMOX BACKUP PULL ENGINE (v${SCRIPT_VERSION})              ${NC}"
    log_msg "${CYAN}${BRAND_HEADER}${NC}"
    log_msg "${BOLD}${BLUE}============================================================================${NC}"
    log_msg "Start Time       : $(date '+%Y-%m-%d %H:%M:%S %Z')"
    log_msg "Source           : ${GREEN}${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_DIR}/${NC} (Port: ${REMOTE_PORT})"
    log_msg "Destination      : ${GREEN}${LOCAL_DIR}/${NC} (Free: ${free_fmt})"
    log_msg "Date Filter      : ${YELLOW}${DATE_TOKEN:-ALL}${NC}"
    log_msg "VMID Filter      : ${YELLOW}${RESOLVED_VMIDS}${NC}"
    log_msg "Transfer Tuning  : Streams=${PARALLEL_JOBS} | BW=${bw_label} | Cipher=${FAST_CIPHER:-default}"
    [[ -n "${LOG_FILE}" ]] && log_msg "Audit Log        : ${LOG_FILE}"
    log_msg "${BOLD}${BLUE}----------------------------------------------------------------------------${NC}"

    local t_start="${SECONDS}"
    local pull_rc=0
    if execute_pull; then
        pull_rc=0
    else
        pull_rc=$?
    fi
    local t_elapsed=$(( SECONDS - t_start ))

    local avg_tput="N/A"
    if (( DRY_RUN == 1 )); then
        avg_tput="N/A (Dry-Run)"
    elif (( REMOTE_INDEX_OK == 1 && TOTAL_MATCH_BYTES > 0 && pull_rc == 0 )); then
        avg_tput=$(awk -v b="${TOTAL_MATCH_BYTES}" -v s="${t_elapsed}" 'BEGIN {
            if (s <= 0) s = 1
            printf "%.1f MiB/s", (b / 1048576) / s
        }')
    fi

    log_msg ""
    log_msg "${BOLD}${BLUE}============================================================================${NC}"
    if (( pull_rc == 0 )); then
        log_msg "${GREEN}[+] Backup pull process completed successfully.${NC}"
    else
        log_msg "${RED}[!] Backup pull completed with errors (exit code: ${pull_rc}).${NC}"
    fi
    log_msg "Finished At      : $(date '+%Y-%m-%d %H:%M:%S %Z')"
    log_msg "Total Duration   : $(format_duration "${t_elapsed}") | Matched Size: ${match_fmt} | Avg Rate: ${avg_tput}"
    [[ -n "${LOG_FILE}" ]] && log_msg "Audit Log Saved  : ${LOG_FILE}"
    log_msg "${BOLD}${BLUE}----------------------------------------------------------------------------${NC}"
    log_msg "${CYAN}${BRAND_HEADER}${NC}"
    log_msg "${BOLD}${BLUE}============================================================================${NC}"

    if (( AUTO_YES == 0 )) && [[ "${TUI_BIN}" != "none" ]]; then
        local recent_files
        recent_files=$(ls -lht "${LOCAL_DIR}" 2>/dev/null | grep -E 'vma|tar|log|notes' | head -n 8 || true)
        local final_report
        final_report=$(printf '%s\n' \
            "Status   : $( (( pull_rc == 0 )) && echo 'SUCCESS' || echo "FAILED (rc=${pull_rc})" )" \
            "Finished : $(date '+%Y-%m-%d %H:%M:%S')" \
            "Duration : $(format_duration "${t_elapsed}") | Size: ${match_fmt} | Rate: ${avg_tput}" \
            "" \
            "Latest Files in ${LOCAL_DIR}:" \
            "${recent_files:-"(none)"}" \
            "" \
            "-------------------------------------------------------------" \
            "${WATERMARK_LINE}" \
            "Docs & Lab: https://oktanetflow.vercel.app/")
        tui_msgbox "Transfer Summary" "${final_report}"
    fi

    exit "${pull_rc}"
}

main "$@"
