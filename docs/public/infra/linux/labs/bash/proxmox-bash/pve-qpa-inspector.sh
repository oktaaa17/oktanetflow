#!/usr/bin/env bash
# ==============================================================================
# Script Name   : pve-qga-inspector.sh
# Version       : 2.0.0
# Purpose       : High-performance Dynamic Proxmox VE VM & QEMU Guest Agent
#                 Inspector (Linux & Windows) with TUI selection, single-pass
#                 caching, batched QGA exec, parallel scanning, & clean tables
# Author        : Dimas Oktavian Ramadhan (Oktanetflow)
# Copyright     : Copyright © 2026 Oktanetflow
# Website       : https://oktanetflow.vercel.app/
# Execution     : bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/pve-qga-inspector.sh | tr -d '\r')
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
readonly SCRIPT_NAME="pve-qga-inspector.sh"
readonly SCRIPT_VERSION="2.0.0"
readonly WATERMARK_LINE="Oktanetflow | Copyright © 2026 Oktanetflow"
readonly BRAND_HEADER="${WATERMARK_LINE}\nDocs & Lab: https://oktanetflow.vercel.app/"
readonly TUI_BACKTITLE="Oktanetflow Proxmox VE QGA Inspector v${SCRIPT_VERSION} | Copyright © 2026 Oktanetflow | https://oktanetflow.vercel.app/"

# Default Options
QGA_TIMEOUT="${QGA_TIMEOUT:-10}"        # Per-command QGA timeout (seconds)
MAX_JOBS="${MAX_JOBS:-4}"               # Parallel VM workers for batch scans
INCLUDE_NET_CONFIG=0                    # Include OS network config files
INCLUDE_FS_INFO=1                       # Include QGA filesystem/disk usage table
JSON_OUTPUT=0                           # Emit structured JSON summary
SELECT_MODE=""                          # "" | "ALL" | "RUNNING"
CUSTOM_EXEC_CMD=""                      # Optional dynamic command inside guest
EXPORT_FILE=""                          # Optional report export path
USE_COLOR=1

declare -a CHECK_PATHS=()               # Optional dynamic guest paths to inspect
declare -a TARGET_VMIDS=()

# ANSI Colors
BOLD='\033[1m'
DIM='\033[2m'
NC='\033[0m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'

# Runtime State & Single-Pass Caches
TUI_BIN=""
TERM_ROWS=24
TERM_COLS=80
TUI_H=20
TUI_W=76
TUI_LIST_H=11
WORK_DIR=""

declare -a ALL_VMIDS=()
declare -A VM_NAME=()
declare -A VM_STATUS=()
declare -A VM_MEM_MB=()
declare -A VM_DISK_GB=()
declare -A VM_PID=()

# ==============================================================================
# CLEANUP & HELP
# ==============================================================================
cleanup() {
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
  bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/proxmox-bash/${SCRIPT_NAME} | tr -d '\r')
  ./${SCRIPT_NAME} [OPTIONS] [VMID ...]

Selection Options (interactive TUI launches automatically if no VMIDs given):
      --all                  Inspect all QEMU VMs on this Proxmox node
      --running              Inspect all currently running QEMU VMs
      --vmids <ID,ID,...>    Comma-separated VMIDs (or pass positional VMIDs)

Dynamic Inspection Options:
      --net-config           Include OS network config files (netplan/interfaces/netsh)
      --no-fs                Skip QGA filesystem/disk usage table
      --check-path <PATH>    Dynamically list/check a path inside guest(s) (repeatable)
      --exec <CMD>           Run a custom read-only diagnostic command inside guest(s)

Performance & Output Options:
  -j, --jobs <N>             Parallel VM inspection workers (default: 4)
  -t, --timeout <SEC>        Timeout per QGA command in seconds (default: 10)
      --json                 Output structured JSON report
  -o, --export <FILE>        Save ANSI-clean report to file
      --no-color             Disable ANSI color codes
  -h, --help                 Show this help message

Examples:
  ./${SCRIPT_NAME} 251 310 311
  ./${SCRIPT_NAME} --running --net-config --check-path /home/lms/web/storage/app/artifact
  ./${SCRIPT_NAME} --all -j 6 --export /tmp/qga-audit.txt
EOF
}

parse_args() {
    local -a raw_vmids=()

    while [[ $# -gt 0 ]]; do
        case "$1" in
            --all)
                SELECT_MODE="ALL"
                shift
                ;;
            --running)
                SELECT_MODE="RUNNING"
                shift
                ;;
            --vmids)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                local IFS=',' tok
                for tok in $2; do
                    tok="${tok// /}"
                    [[ -n "${tok}" ]] && raw_vmids+=("${tok}")
                done
                shift 2
                ;;
            --net-config)
                INCLUDE_NET_CONFIG=1
                shift
                ;;
            --no-fs)
                INCLUDE_FS_INFO=0
                shift
                ;;
            --check-path)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                CHECK_PATHS+=("$2")
                shift 2
                ;;
            --exec)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                CUSTOM_EXEC_CMD="$2"
                shift 2
                ;;
            -j|--jobs)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                if ! [[ "$2" =~ ^[1-9][0-9]*$ ]]; then
                    echo "[ERROR] --jobs must be a positive integer." >&2
                    exit 2
                fi
                MAX_JOBS="$2"
                shift 2
                ;;
            -t|--timeout)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                if ! [[ "$2" =~ ^[1-9][0-9]*$ ]]; then
                    echo "[ERROR] --timeout must be a positive integer (seconds)." >&2
                    exit 2
                fi
                QGA_TIMEOUT="$2"
                shift 2
                ;;
            --json)
                JSON_OUTPUT=1
                USE_COLOR=0
                shift
                ;;
            -o|--export)
                [[ $# -lt 2 ]] && { echo "[ERROR] Missing value for $1" >&2; exit 2; }
                EXPORT_FILE="$2"
                shift 2
                ;;
            --no-color)
                USE_COLOR=0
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
                raw_vmids+=("$1")
                shift
                ;;
        esac
    done

    if (( ${#raw_vmids[@]} > 0 )); then
        TARGET_VMIDS=("${raw_vmids[@]}")
    fi

    if (( USE_COLOR == 0 )); then
        BOLD=''; DIM=''; NC=''; BLUE=''; CYAN=''; GREEN=''; YELLOW=''; RED=''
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
    (( TUI_W > 114 )) && TUI_W=114
    TUI_LIST_H=$(( TUI_H - 9 ))
    (( TUI_LIST_H < 6 )) && TUI_LIST_H=6
}

tui_msgbox() {
    local title="$1" text="$2"
    if [[ "${TUI_BIN}" == "whiptail" || "${TUI_BIN}" == "dialog" ]]; then
        "${TUI_BIN}" --backtitle "${TUI_BACKTITLE}" --title "${title}" \
            --msgbox "${text}" 12 74 </dev/tty >/dev/tty 2>&1 || true
    else
        echo -e "\n[${title}]\n${text}\n" >/dev/tty
        read -r -p "Press Enter to continue..." _ </dev/tty || true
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
        echo -e "\n=== ${title} ===\n${prompt}" >/dev/tty
        read -r -p "[default: ${default_val}]: " result </dev/tty || return 1
        printf '%s' "${result:-${default_val}}"
        return 0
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
        echo -e "\n=== ${title} ===\n${prompt}" >/dev/tty
        local idx=1 i
        local -a tags=()
        for (( i = 0; i < ${#items[@]}; i += 3 )); do
            printf '  [%2d] %-10s %-4s %s\n' "${idx}" "${items[i]}" "[${items[i+2]}]" "${items[i+1]}" >/dev/tty
            tags+=("${items[i]}")
            (( ++idx ))
        done
        local picks=""
        read -r -p "Enter comma-separated numbers, 'running', 'all', or 'q': " picks </dev/tty || return 1
        [[ "${picks,,}" == "q" ]] && return 1
        [[ "${picks,,}" == "all" ]] && { echo "ALL"; return 0; }
        [[ "${picks,,}" == "running" ]] && { echo "RUNNING"; return 0; }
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
# SINGLE-PASS PROXMOX VM CACHE (1 `qm list` call for the entire run)
# ==============================================================================
load_vm_cache() {
    ALL_VMIDS=()
    VM_NAME=()
    VM_STATUS=()
    VM_MEM_MB=()
    VM_DISK_GB=()
    VM_PID=()

    local vmid name status mem disk pid
    while read -r vmid name status mem disk pid; do
        [[ "${vmid}" =~ ^[0-9]+$ ]] || continue
        ALL_VMIDS+=("${vmid}")
        VM_NAME["${vmid}"]="${name:-unnamed}"
        VM_STATUS["${vmid}"]="${status:-unknown}"
        VM_MEM_MB["${vmid}"]="${mem:-0}"
        VM_DISK_GB["${vmid}"]="${disk:-0}"
        VM_PID["${vmid}"]="${pid:-0}"
    done < <(qm list 2>/dev/null || true)

    if (( ${#ALL_VMIDS[@]} > 0 )); then
        mapfile -t ALL_VMIDS < <(printf '%s\n' "${ALL_VMIDS[@]}" | sort -nu)
    fi
}

# Read Proxmox VM config directly from pmxcfs (0ms) with fallback to 1 `qm config` call
read_vm_config() {
    local vmid="$1"
    local conf_file="/etc/pve/qemu-server/${vmid}.conf"
    if [[ -r "${conf_file}" ]]; then
        cat "${conf_file}"
        return 0
    fi
    qm config "${vmid}" 2>/dev/null
}

run_with_timeout() {
    if command -v timeout >/dev/null 2>&1; then
        timeout "${QGA_TIMEOUT}" "$@"
    else
        "$@"
    fi
}

# ==============================================================================
# INTERACTIVE TUI VM & DIAGNOSTIC SCOPE SELECTION
# ==============================================================================
select_vms_interactive() {
    if (( ${#ALL_VMIDS[@]} == 0 )); then
        echo -e "${RED}[ERROR] No QEMU VMs found on node $(hostname -s 2>/dev/null || hostname).${NC}" >&2
        exit 1
    fi

    local -a items=()
    local running_cnt=0
    local vid
    for vid in "${ALL_VMIDS[@]}"; do
        [[ "${VM_STATUS["${vid}"]}" == "running" ]] && (( ++running_cnt ))
    done

    items+=("RUNNING" "All currently running VMs (${running_cnt} VM(s)) — Fastest QGA scan" "OFF")
    items+=("ALL"     "All VMs on this node (${#ALL_VMIDS[@]} VM(s), including stopped)" "OFF")

    for vid in "${ALL_VMIDS[@]}"; do
        items+=("${vid}" "$(printf '%-22s | %-8s | %6s MB | %7s GB' \
            "${VM_NAME["${vid}"]:0:22}" "${VM_STATUS["${vid}"]}" "${VM_MEM_MB["${vid}"]}" "${VM_DISK_GB["${vid}"]}")" "OFF")
    done

    while true; do
        local raw
        raw=$(tui_checklist "Step 1/2: Select VM(s) to Inspect" \
            "Node: $(hostname -s 2>/dev/null || hostname) | Total: ${#ALL_VMIDS[@]} VM(s), Running: ${running_cnt}\nUse [SPACE] to select VMIDs (or RUNNING / ALL), then press [ENTER]." \
            "${items[@]}") || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }

        TARGET_VMIDS=()
        local -A seen=()
        local want_all=0 want_run=0 line
        while IFS= read -r line; do
            line="${line%\"}"
            line="${line#\"}"
            [[ -n "${line}" ]] || continue
            case "${line}" in
                ALL)     want_all=1 ;;
                RUNNING) want_run=1 ;;
                *)
                    if [[ "${line}" =~ ^[0-9]+$ && -z "${seen["${line}"]:-}" ]]; then
                        TARGET_VMIDS+=("${line}")
                        seen["${line}"]=1
                    fi
                    ;;
            esac
        done <<< "${raw}"

        if (( want_all == 1 )); then
            TARGET_VMIDS=("${ALL_VMIDS[@]}")
            break
        elif (( want_run == 1 )); then
            for vid in "${ALL_VMIDS[@]}"; do
                [[ "${VM_STATUS["${vid}"]}" == "running" ]] && TARGET_VMIDS+=("${vid}")
            done
            if (( ${#TARGET_VMIDS[@]} == 0 )); then
                tui_msgbox "No Running VMs" "No currently running VMs found on this node."
                continue
            fi
            break
        elif (( ${#TARGET_VMIDS[@]} > 0 )); then
            break
        else
            tui_msgbox "No VM Selected" "Please select at least one VMID using [SPACE]."
        fi
    done

    # Step 2/2: Dynamic diagnostic modules checklist
    local opts
    opts=$(tui_checklist "Step 2/2: Select Dynamic Inspection Modules" \
        "Choose which guest details to collect (QGA OS, IPs, & CPU/RAM/Routes are always included):" \
        "FSINFO"    "Mounted Filesystems & Disk Usage % (Universal QGA)" "ON" \
        "NETCONFIG" "OS Network Config Files (netplan / interfaces / netsh)" "OFF" \
        "CHECKPATH" "Check a custom directory/file path inside guest(s)..." "OFF" \
        "CUSTOMCMD" "Run a custom read-only diagnostic command inside guest(s)..." "OFF") \
        || { echo -e "${YELLOW}[ABORT] Cancelled by user.${NC}"; exit 0; }

    INCLUDE_FS_INFO=0
    INCLUDE_NET_CONFIG=0
    local want_path=0 want_cmd=0 opt
    while IFS= read -r opt; do
        opt="${opt%\"}"
        opt="${opt#\"}"
        case "${opt}" in
            FSINFO)    INCLUDE_FS_INFO=1 ;;
            NETCONFIG) INCLUDE_NET_CONFIG=1 ;;
            CHECKPATH) want_path=1 ;;
            CUSTOMCMD) want_cmd=1 ;;
        esac
    done <<< "${opts}"

    if (( want_path == 1 )); then
        local p_in
        p_in=$(tui_inputbox "Dynamic Guest Path Check" \
            "Enter one or more paths (comma-separated) to inspect inside guest(s):\nExample: /var/log,/home/lms/web/storage/app/artifact" \
            "/var/log") || true
        if [[ -n "${p_in}" ]]; then
            local IFS=',' tok
            for tok in ${p_in}; do
                tok="${tok#"${tok%%[![:space:]]*}"}"
                tok="${tok%"${tok##*[![:space:]]}"}"
                [[ -n "${tok}" ]] && CHECK_PATHS+=("${tok}")
            done
        fi
    fi

    if (( want_cmd == 1 )); then
        CUSTOM_EXEC_CMD=$(tui_inputbox "Custom Guest Command" \
            "Enter a read-only diagnostic command to execute inside each guest:\nExample: ss -tulpn | head -n 15" \
            "") || true
    fi
}

# ==============================================================================
# PER-VM INSPECTION WORKER (Optimized: 0-1 config read, 1 batched exec, 1 python3)
# ==============================================================================
inspect_single_vm() {
    local vmid="$1"
    local vm_dir="${WORK_DIR}/vm_${vmid}"
    mkdir -p "${vm_dir}"

    local t_start_ms
    t_start_ms=$(date +%s%3N 2>/dev/null || echo "$(( SECONDS * 1000 ))")

    local status="${VM_STATUS["${vmid}"]:-unknown}"
    local name="${VM_NAME["${vmid}"]:-}"
    local mem_mb="${VM_MEM_MB["${vmid}"]:-0}"
    local disk_gb="${VM_DISK_GB["${vmid}"]:-0}"
    local node_short
    node_short=$(hostname -s 2>/dev/null || hostname)

    # Validate numeric VMID & existence
    if ! [[ "${vmid}" =~ ^[0-9]+$ ]]; then
        printf '%s\t%s\t%s\t%s\t%s\t%s\t%s\n' "${vmid}" "-" "INVALID" "-" "N/A" "-" "0ms" > "${vm_dir}/summary.tsv"
        printf '%b[✗] '\''%s'\'' is not a valid numeric VMID. Skipped.%b\n' "${RED}" "${vmid}" "${NC}" > "${vm_dir}/report.txt"
        printf '{"vmid":"%s","valid":false,"error":"invalid_vmid"}\n' "${vmid}" > "${vm_dir}/result.json"
        return 0
    fi

    if ! read_vm_config "${vmid}" > "${vm_dir}/config.txt"; then
        printf '%s\t%s\t%s\t%s\t%s\t%s\t%s\n' "${vmid}" "-" "NOT_FOUND" "-" "N/A" "-" "0ms" > "${vm_dir}/summary.tsv"
        printf '%b[✗] VMID %s not found on node %s.%b\n' "${RED}" "${vmid}" "${node_short}" "${NC}" > "${vm_dir}/report.txt"
        printf '{"vmid":%s,"valid":false,"error":"not_found"}\n' "${vmid}" > "${vm_dir}/result.json"
        return 0
    fi

    # Refresh status only if VM wasn't in initial `qm list` cache
    if [[ "${status}" == "unknown" ]]; then
        status=$(qm status "${vmid}" 2>/dev/null | awk '{print $2}' || echo "unknown")
    fi

    local qga_active=0
    local is_windows=0

    # Fast-skip QGA probes if VM is stopped (avoids wasted timeout & Perl startup!)
    if [[ "${status}" == "running" ]]; then
        # Use get-osinfo directly as liveness probe (saves 1 `qm agent ping` Perl boot!)
        if run_with_timeout qm guest cmd "${vmid}" get-osinfo > "${vm_dir}/osinfo.json" 2>/dev/null \
           && [[ -s "${vm_dir}/osinfo.json" ]]; then
            qga_active=1
        elif run_with_timeout qm agent "${vmid}" ping >/dev/null 2>&1; then
            qga_active=1
            : > "${vm_dir}/osinfo.json"
        fi
    fi

    if (( qga_active == 1 )); then
        # Collect universal QGA telemetry (gracefully tolerates unsupported commands)
        run_with_timeout qm guest cmd "${vmid}" get-host-name > "${vm_dir}/hostname.json" 2>/dev/null || : > "${vm_dir}/hostname.json"
        run_with_timeout qm guest cmd "${vmid}" network-get-interfaces > "${vm_dir}/ifaces.json" 2>/dev/null || : > "${vm_dir}/ifaces.json"
        if (( INCLUDE_FS_INFO == 1 )); then
            run_with_timeout qm guest cmd "${vmid}" get-fsinfo > "${vm_dir}/fsinfo.json" 2>/dev/null || : > "${vm_dir}/fsinfo.json"
        fi

        # Detect Windows vs Linux from cached config + already-fetched osinfo (0 extra `qm` calls!)
        if grep -qiE '^ostype:[[:space:]]*w' "${vm_dir}/config.txt" \
           || grep -qi 'windows' "${vm_dir}/osinfo.json" 2>/dev/null; then
            is_windows=1
        fi

        # SINGLE BATCHED `qm guest exec` call (replaces 4 separate exec round-trips!)
        if (( is_windows == 1 )); then
            local win_script='echo ===SYS=== & (wmic os get LastBootUpTime,FreePhysicalMemory,TotalVisibleMemorySize /value 2>nul || systeminfo 2>nul | findstr /i /b "Total Available System") & echo ===ROUTE=== & route print -4 0.0.0.0 2>nul'
            if (( INCLUDE_NET_CONFIG == 1 )); then
                win_script+=' & echo ===NETCFG=== & netsh interface ip show config 2>nul'
            else
                win_script+=' & echo ===DNS=== & ipconfig /all 2>nul | findstr /i "Adapter IPv4 Default DNS"'
            fi
            local p
            for p in "${CHECK_PATHS[@]}"; do
                win_script+=" & echo ===PATH:${p}=== & if exist \"${p}\" (dir \"${p}\") else (echo [Not found: ${p}])"
            done
            if [[ -n "${CUSTOM_EXEC_CMD}" ]]; then
                win_script+=" & echo ===CUSTOM=== & ${CUSTOM_EXEC_CMD}"
            fi
            run_with_timeout qm guest exec "${vmid}" -- cmd /c "${win_script}" > "${vm_dir}/exec.json" 2>&1 || true
        else
            local linux_script=""
            linux_script+='printf "===SYS===\n"; '
            linux_script+='uptime -p 2>/dev/null || uptime; '
            linux_script+='awk "/^MemTotal:|^MemAvailable:/{a[\$1]=\$2} END{if(a[\"MemTotal:\"]>0) printf \"MEM: %.0f / %.0f MiB (%.0f%% used)\n\", (a[\"MemTotal:\"]-a[\"MemAvailable:\"])/1024, a[\"MemTotal:\"]/1024, (a[\"MemTotal:\"]-a[\"MemAvailable:\"])*100/a[\"MemTotal:\"]}" /proc/meminfo 2>/dev/null; '
            linux_script+='printf "LOAD: "; cut -d" " -f1-3 /proc/loadavg 2>/dev/null; '
            linux_script+='printf "===ROUTE===\n"; ip route 2>/dev/null | head -n 6; '
            linux_script+='printf "===DNS===\n"; grep -E "^nameserver" /etc/resolv.conf 2>/dev/null | head -n 5; '
            if (( INCLUDE_NET_CONFIG == 1 )); then
                linux_script+='printf "===NETCFG===\n"; head -n 50 /etc/netplan/*.yaml /etc/network/interfaces /etc/sysconfig/network-scripts/ifcfg-* /etc/NetworkManager/system-connections/*.nmconnection 2>/dev/null || echo "No standard network config files found."; '
            fi
            local p p_esc
            for p in "${CHECK_PATHS[@]}"; do
                p_esc="${p//\'/\'\\\'\'}"
                linux_script+="printf '===PATH:%s===\n' '${p_esc}'; if [ -e '${p_esc}' ]; then ls -lh '${p_esc}' 2>&1 | head -n 30; else echo '(-) Path not found on this VM.'; fi; "
            done
            if [[ -n "${CUSTOM_EXEC_CMD}" ]]; then
                local c_esc="${CUSTOM_EXEC_CMD//\'/\'\\\'\'}"
                linux_script+="printf '===CUSTOM===\n'; sh -c '${c_esc}' 2>&1 | head -n 40; "
            fi
            run_with_timeout qm guest exec "${vmid}" -- sh -c "${linux_script}" > "${vm_dir}/exec.json" 2>&1 || true
        fi
    fi

    local t_end_ms elapsed_ms
    t_end_ms=$(date +%s%3N 2>/dev/null || echo "$(( SECONDS * 1000 ))")
    elapsed_ms=$(( t_end_ms - t_start_ms ))
    (( elapsed_ms < 0 )) && elapsed_ms=0

    # SINGLE Python3 pass per VM to parse ALL JSON + config & produce clean formatted output + JSON
    python3 - "${vm_dir}" "${vmid}" "${name}" "${status}" "${mem_mb}" "${disk_gb}" \
              "${qga_active}" "${is_windows}" "${elapsed_ms}" "${USE_COLOR}" <<'PYEOF'
import json, os, re, sys

(vm_dir, vmid, cached_name, status, mem_mb, disk_gb,
 qga_active_s, is_win_s, elapsed_ms, use_color_s) = sys.argv[1:11]

qga_active = (qga_active_s == "1")
is_win = (is_win_s == "1")
use_color = (use_color_s == "1")

C = {
    "B": "\033[1m" if use_color else "",
    "D": "\033[2m" if use_color else "",
    "N": "\033[0m" if use_color else "",
    "BL": "\033[0;34m" if use_color else "",
    "CY": "\033[0;36m" if use_color else "",
    "G": "\033[0;32m" if use_color else "",
    "Y": "\033[1;33m" if use_color else "",
    "R": "\033[0;31m" if use_color else "",
}

def read_json(fname):
    p = os.path.join(vm_dir, fname)
    if not os.path.exists(p):
        return None
    try:
        with open(p, "r", encoding="utf-8", errors="replace") as f:
            txt = f.read().strip()
        return json.loads(txt) if txt else None
    except Exception:
        return None

def fmt_bytes(b):
    try:
        b = float(b)
    except Exception:
        return "-"
    for unit in ("B", "KiB", "MiB", "GiB", "TiB"):
        if b < 1024.0 or unit == "TiB":
            return f"{b:.1f} {unit}" if unit != "B" else f"{int(b)} B"
        b /= 1024.0
    return "-"

# 1. Parse Proxmox VM config (stop before [snapshot] sections)
cfg = {}
nets = []
ipcfgs = []
cfg_path = os.path.join(vm_dir, "config.txt")
if os.path.exists(cfg_path):
    with open(cfg_path, "r", encoding="utf-8", errors="replace") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            if line.startswith("["):
                break
            if ":" in line:
                k, v = line.split(":", 1)
                k, v = k.strip(), v.strip()
                if re.match(r"^net\d+$", k):
                    nets.append((k, v))
                elif re.match(r"^ipconfig\d+$", k):
                    ipcfgs.append((k, v))
                else:
                    cfg[k] = v

vm_name = cached_name or cfg.get("name", f"vm-{vmid}")
ostype = cfg.get("ostype", "unknown")
cores = cfg.get("cores", "1")
sockets = cfg.get("sockets", "1")
vcpus = f"{cores}c x {sockets}s"
mem_cfg = cfg.get("memory", mem_mb)
agent_cfg = cfg.get("agent", "disabled")
onboot = cfg.get("onboot", "0")

# 2. Parse QGA payloads
osinfo = read_json("osinfo.json") or {}
hinfo = read_json("hostname.json") or {}
ifaces_raw = read_json("ifaces.json") or []
fsinfo_raw = read_json("fsinfo.json") or []
exec_raw = read_json("exec.json")

guest_os = osinfo.get("pretty-name") or osinfo.get("name") or ("Windows" if is_win else "-")
guest_kernel = osinfo.get("kernel-release", "-")
guest_arch = osinfo.get("machine", "")
guest_host = hinfo.get("host-name", "-")

# Parse Network Interfaces cleanly
nics = []
primary_ip = "-"
if isinstance(ifaces_raw, list):
    for iface in ifaces_raw:
        iname = str(iface.get("name", "-"))
        if iname.lower().startswith("loopback") or iname == "lo":
            continue
        mac = str(iface.get("hardware-address", "-"))
        v4s, v6s = [], []
        for ip in iface.get("ip-addresses", []) or []:
            addr = str(ip.get("ip-address", ""))
            pref = ip.get("prefix", "")
            itype = str(ip.get("ip-address-type", ""))
            if not addr:
                continue
            cidr = f"{addr}/{pref}" if pref != "" else addr
            if itype == "ipv4" or ("." in addr and ":" not in addr):
                v4s.append(cidr)
                if primary_ip == "-" and not addr.startswith("127.") and not addr.startswith("169.254."):
                    primary_ip = addr
            elif not addr.startswith("fe80:") and addr != "::1":
                v6s.append(cidr)
        ips = v4s + v6s
        nics.append({"name": iname, "mac": mac, "ips": ips})

# Parse Mounted Filesystems (Universal Linux & Windows via QGA get-fsinfo)
mounts = []
if isinstance(fsinfo_raw, list):
    for fs in fsinfo_raw:
        mp = str(fs.get("mountpoint", "-"))
        fstype = str(fs.get("type", "-"))
        dev = str(fs.get("name", "-"))
        total = fs.get("total-bytes")
        used = fs.get("used-bytes")
        if total is None or total == 0:
            continue
        if fstype in ("tmpfs", "devtmpfs", "squashfs", "overlay"):
            continue
        pct = (float(used or 0) * 100.0 / float(total)) if total else 0.0
        mounts.append({
            "mountpoint": mp, "device": dev, "type": fstype,
            "used": fmt_bytes(used or 0), "total": fmt_bytes(total), "pct": pct
        })

# Parse Batched Guest Exec sections
exec_sections = {}
exec_err = ""
if isinstance(exec_raw, dict):
    out_data = str(exec_raw.get("out-data", "")).replace("\r\n", "\n")
    err_data = str(exec_raw.get("err-data", "")).replace("\r\n", "\n").strip()
    if err_data:
        exec_err = err_data
    cur_sec = "RAW"
    for line in out_data.splitlines():
        m = re.match(r"^===([A-Z0-9_]+(?::.*)?)===\s*$", line.strip())
        if m:
            cur_sec = m.group(1)
            exec_sections.setdefault(cur_sec, [])
        else:
            exec_sections.setdefault(cur_sec, []).append(line)
else:
    ep = os.path.join(vm_dir, "exec.json")
    if os.path.exists(ep):
        with open(ep, "r", encoding="utf-8", errors="replace") as f:
            raw_err = f.read().strip()
        if raw_err:
            exec_err = raw_err

# 3. Render Clean Formatted Report
lines = []
st_color = C["G"] if status == "running" else (C["Y"] if status == "stopped" else C["R"])
qga_badge = f'{C["G"]}ACTIVE{C["N"]}' if qga_active else f'{C["R"]}INACTIVE{C["N"]}'
os_family = "Windows" if is_win else ("Linux/Unix" if qga_active else ostype)

lines.append(f'{C["B"]}{C["BL"]}============================================================================{C["N"]}')
lines.append(f'{C["B"]}{C["CY"]}  VMID {vmid} | {vm_name}{C["N"]}  [{st_color}{status.upper()}{C["N"]}]  QGA: {qga_badge}  {C["D"]}({elapsed_ms} ms){C["N"]}')
lines.append(f'{C["B"]}{C["BL"]}============================================================================{C["N"]}')

# Proxmox Host-Side Specs
lines.append(f'{C["B"]}{C["Y"]}--> Proxmox VM Configuration{C["N"]}')
lines.append(f'  OS Type / Family : {ostype} ({os_family})  |  vCPU: {vcpus}  |  RAM: {mem_cfg} MiB  |  BootDisk: {disk_gb} GB')
lines.append(f'  Agent Config     : {agent_cfg}  |  Onboot: {onboot}')
for k, v in nets:
    lines.append(f'  Hypervisor {k:<5} : {v}')
for k, v in ipcfgs:
    lines.append(f'  Cloud-Init {k:<5} : {v}')

if qga_active:
    lines.append(f'\n{C["B"]}{C["Y"]}--> Guest OS & Runtime Info (QGA){C["N"]}')
    arch_str = f" ({guest_arch})" if guest_arch else ""
    lines.append(f'  Hostname         : {guest_host}')
    lines.append(f'  OS / Kernel      : {guest_os}{arch_str}  |  Kernel: {guest_kernel}')

    sys_lines = [l.strip() for l in exec_sections.get("SYS", []) if l.strip()]
    for sl in sys_lines:
        lines.append(f'  Runtime          : {sl}')

    # Network Interfaces Table
    lines.append(f'\n{C["B"]}{C["Y"]}--> Guest Network Interfaces (QGA Universal){C["N"]}')
    if nics:
        lines.append(f'  {"Interface":<18} | {"MAC Address":<18} | IP Addresses')
        lines.append(f'  {"-"*18}-+-{"-"*18}-+-{"-"*34}')
        for nic in nics:
            ip_str = ", ".join(nic["ips"]) if nic["ips"] else "No IP"
            lines.append(f'  {nic["name"][:18]:<18} | {nic["mac"][:18]:<18} | {ip_str}')
    else:
        lines.append('  (No non-loopback interfaces reported by QGA)')

    # Routes & DNS
    route_lines = [l.strip() for l in exec_sections.get("ROUTE", []) if l.strip()]
    dns_lines = [l.strip() for l in exec_sections.get("DNS", []) if l.strip()]
    if route_lines or dns_lines:
        lines.append(f'\n{C["B"]}{C["Y"]}--> Routing & DNS{C["N"]}')
        for rl in route_lines[:5]:
            lines.append(f'  Route : {rl}')
        for dl in dns_lines[:5]:
            lines.append(f'  DNS   : {dl}')

    # Filesystems / Disk Usage Table
    if mounts:
        lines.append(f'\n{C["B"]}{C["Y"]}--> Mounted Filesystems & Disk Usage (QGA){C["N"]}')
        lines.append(f'  {"Mountpoint":<20} | {"Type":<8} | {"Used / Total":<21} | Usage')
        lines.append(f'  {"-"*20}-+-{"-"*8}-+-{"-"*21}-+-{"-"*10}')
        for m in mounts:
            pc = C["R"] if m["pct"] >= 90 else (C["Y"] if m["pct"] >= 80 else C["G"])
            ut = f'{m["used"]} / {m["total"]}'
            lines.append(f'  {m["mountpoint"][:20]:<20} | {m["type"][:8]:<8} | {ut:<21} | {pc}{m["pct"]:5.1f}%{C["N"]}')

    # Optional OS Network Config
    if "NETCFG" in exec_sections:
        lines.append(f'\n{C["B"]}{C["Y"]}--> OS Network Configuration Files{C["N"]}')
        for nl in exec_sections["NETCFG"]:
            lines.append(f'  {nl}')

    # Optional Dynamic Path Checks
    for sec_k, sec_v in exec_sections.items():
        if sec_k.startswith("PATH:"):
            path_lbl = sec_k[5:]
            lines.append(f'\n{C["B"]}{C["Y"]}--> Dynamic Path Check: {path_lbl}{C["N"]}')
            for pl in sec_v:
                lines.append(f'  {pl}')

    # Optional Custom Exec Command
    if "CUSTOM" in exec_sections:
        lines.append(f'\n{C["B"]}{C["Y"]}--> Custom Diagnostic Command Output{C["N"]}')
        for cl in exec_sections["CUSTOM"]:
            lines.append(f'  {cl}')

    if exec_err:
        lines.append(f'  {C["D"]}[stderr] {exec_err}{C["N"]}')
else:
    lines.append(f'\n{C["R"]}[✗] QEMU Guest Agent NOT ACTIVE (VM Status: {status}){C["N"]}')
    if status != "running":
        lines.append(f'  -> Start VM first       : qm start {vmid}')
    if "1" not in agent_cfg and "enabled=1" not in agent_cfg:
        lines.append(f'  -> Enable in PVE config : qm set {vmid} --agent enabled=1')
    lines.append('  -> Linux Guest          : apt install -y qemu-guest-agent && systemctl enable --now qemu-guest-agent')
    lines.append('  -> Windows Guest        : Install virtio-win-guest-tools.exe (QEMU-GA)')

lines.append("")

with open(os.path.join(vm_dir, "report.txt"), "w", encoding="utf-8") as f:
    f.write("\n".join(lines) + "\n")

# Write compact TSV summary row
qga_str = "ACTIVE" if qga_active else ("STOPPED" if status != "running" else "INACTIVE")
os_short = guest_os if qga_active else ostype
with open(os.path.join(vm_dir, "summary.tsv"), "w", encoding="utf-8") as f:
    f.write(f"{vmid}\t{vm_name}\t{status}\t{os_short}\t{qga_str}\t{primary_ip}\t{elapsed_ms}ms\n")

# Write structured JSON record
record = {
    "vmid": int(vmid),
    "name": vm_name,
    "status": status,
    "ostype": ostype,
    "qga_active": qga_active,
    "guest_hostname": guest_host if qga_active else None,
    "guest_os": guest_os if qga_active else None,
    "guest_kernel": guest_kernel if qga_active else None,
    "primary_ip": primary_ip if primary_ip != "-" else None,
    "interfaces": nics,
    "filesystems": mounts,
    "scan_ms": int(elapsed_ms),
}
with open(os.path.join(vm_dir, "result.json"), "w", encoding="utf-8") as f:
    json.dump(record, f)
PYEOF
}

# ==============================================================================
# MAIN ENTRYPOINT
# ==============================================================================
main() {
    parse_args "$@"

    if [[ "${EUID}" -ne 0 && "${PVE_QGA_ALLOW_NONROOT:-0}" -ne 1 ]]; then
        echo -e "${RED}[ERROR] This Proxmox QGA inspector must be executed as root.${NC}" >&2
        exit 1
    fi

    local cmd
    for cmd in qm python3; do
        if ! command -v "${cmd}" >/dev/null 2>&1; then
            echo -e "${RED}[ERROR] Required command not found: ${cmd}${NC}" >&2
            exit 127
        fi
    done

    WORK_DIR=$(mktemp -d)
    load_vm_cache

    # Resolve target VMIDs via flags, positional args, or interactive TUI
    if [[ "${SELECT_MODE}" == "ALL" ]]; then
        TARGET_VMIDS=("${ALL_VMIDS[@]}")
    elif [[ "${SELECT_MODE}" == "RUNNING" ]]; then
        local vid
        for vid in "${ALL_VMIDS[@]}"; do
            [[ "${VM_STATUS["${vid}"]}" == "running" ]] && TARGET_VMIDS+=("${vid}")
        done
    elif (( ${#TARGET_VMIDS[@]} == 0 )); then
        detect_tui
        if [[ "${TUI_BIN}" != "none" ]]; then
            select_vms_interactive
        else
            echo "Usage: $0 [--all | --running | VMID ...]"
            echo ""
            echo "VMs on this node:"
            qm list
            exit 1
        fi
    fi

    if (( ${#TARGET_VMIDS[@]} == 0 )); then
        echo -e "${YELLOW}[INFO] No matching VMs to inspect.${NC}"
        exit 0
    fi

    local batch_start_ms
    batch_start_ms=$(date +%s%3N 2>/dev/null || echo "$(( SECONDS * 1000 ))")

    # Parallel worker pool (bounded by MAX_JOBS) — preserves deterministic output order
    local active_jobs=0
    local vid
    if (( MAX_JOBS <= 1 || ${#TARGET_VMIDS[@]} == 1 )); then
        for vid in "${TARGET_VMIDS[@]}"; do
            inspect_single_vm "${vid}"
        done
    else
        for vid in "${TARGET_VMIDS[@]}"; do
            inspect_single_vm "${vid}" &
            (( ++active_jobs ))
            if (( active_jobs >= MAX_JOBS )); then
                if (( BASH_VERSINFO[0] > 4 || (BASH_VERSINFO[0] == 4 && BASH_VERSINFO[1] >= 3) )); then
                    wait -n || true
                    (( --active_jobs ))
                else
                    wait
                    active_jobs=0
                fi
            fi
        done
        wait
    fi

    local batch_end_ms batch_ms
    batch_end_ms=$(date +%s%3N 2>/dev/null || echo "$(( SECONDS * 1000 ))")
    batch_ms=$(( batch_end_ms - batch_start_ms ))

    # JSON output mode
    if (( JSON_OUTPUT == 1 )); then
        local json_out
        json_out=$(python3 - "${WORK_DIR}" "${batch_ms}" "${TARGET_VMIDS[@]}" <<'PYEOF'
import json, os, socket, sys
work_dir, batch_ms = sys.argv[1], int(sys.argv[2])
vmids = sys.argv[3:]
results = []
for v in vmids:
    p = os.path.join(work_dir, f"vm_{v}", "result.json")
    if os.path.exists(p):
        with open(p, "r", encoding="utf-8") as f:
            results.append(json.load(f))
payload = {
    "brand": "Oktanetflow | Copyright © 2026 Oktanetflow",
    "website": "https://oktanetflow.vercel.app/",
    "node": socket.gethostname(),
    "total_vms": len(results),
    "total_scan_ms": batch_ms,
    "vms": results,
}
print(json.dumps(payload, indent=2))
PYEOF
)
        printf '%s\n' "${json_out}"
        if [[ -n "${EXPORT_FILE}" ]]; then
            printf '%s\n' "${json_out}" > "${EXPORT_FILE}"
        fi
        exit 0
    fi

    # Render Final Formatted Output (in requested VMID order)
    local out_file="${WORK_DIR}/full_report.txt"
    {
        echo -e "${BOLD}${BLUE}============================================================================${NC}"
        echo -e "${BOLD}${CYAN}         OKTANETFLOW PROXMOX VE DYNAMIC VM & QGA INSPECTOR                  ${NC}"
        echo -e "${CYAN}${BRAND_HEADER}${NC}"
        echo -e "${BOLD}${BLUE}============================================================================${NC}"
        echo -e "Scan Timestamp  : $(date '+%Y-%m-%d %H:%M:%S %Z')"
        echo -e "Proxmox Node    : $(hostname -f 2>/dev/null || hostname)"
        echo -e "Targets Scanned : ${#TARGET_VMIDS[@]} VM(s) | Workers: ${MAX_JOBS} | QGA Timeout: ${QGA_TIMEOUT}s"
        echo ""

        for vid in "${TARGET_VMIDS[@]}"; do
            if [[ -f "${WORK_DIR}/vm_${vid}/report.txt" ]]; then
                cat "${WORK_DIR}/vm_${vid}/report.txt"
            fi
        done

        # Executive Summary Table
        echo -e "${BOLD}${BLUE}============================================================================${NC}"
        echo -e "${BOLD}${CYAN}  QGA INSPECTION SUMMARY TABLE${NC}"
        echo -e "${BOLD}${BLUE}============================================================================${NC}"
        printf '%-6s | %-16s | %-8s | %-18s | %-8s | %-15s | %s\n' \
            "VMID" "Name" "Status" "OS" "QGA" "Primary IP" "Time"
        echo "-------|------------------|----------|--------------------|----------|-----------------|--------"

        local active_cnt=0 inactive_cnt=0
        local s_id s_name s_st s_os s_qga s_ip s_ms
        for vid in "${TARGET_VMIDS[@]}"; do
            if [[ -f "${WORK_DIR}/vm_${vid}/summary.tsv" ]]; then
                IFS=$'\t' read -r s_id s_name s_st s_os s_qga s_ip s_ms < "${WORK_DIR}/vm_${vid}/summary.tsv"
                [[ "${s_qga}" == "ACTIVE" ]] && (( ++active_cnt )) || (( ++inactive_cnt ))
                printf '%-6s | %-16s | %-8s | %-18s | %-8s | %-15s | %s\n' \
                    "${s_id}" "${s_name:0:16}" "${s_st:0:8}" "${s_os:0:18}" "${s_qga}" "${s_ip:0:15}" "${s_ms}"
            fi
        done

        echo "----------------------------------------------------------------------------"
        echo -e "QGA Active      : ${GREEN}${active_cnt}${NC} | Inactive/Stopped: ${YELLOW}${inactive_cnt}${NC} | Total Scan Time: ${BOLD}${batch_ms} ms${NC}"
        if [[ -n "${EXPORT_FILE}" ]]; then
            echo -e "Report Exported : ${EXPORT_FILE}"
        fi
        echo ""
        echo -e "${BOLD}${BLUE}============================================================================${NC}"
        echo -e "${GREEN}Inspection completed successfully.${NC}"
        echo -e "${BOLD}${BLUE}----------------------------------------------------------------------------${NC}"
        echo -e "${CYAN}${BRAND_HEADER}${NC}"
        echo -e "${BOLD}${BLUE}============================================================================${NC}"
    } > "${out_file}"

    cat "${out_file}"

    if [[ -n "${EXPORT_FILE}" ]]; then
        sed -E $'s/\x1B\\[[0-9;]*[mK]//g' "${out_file}" > "${EXPORT_FILE}"
    fi
}

main "$@"
