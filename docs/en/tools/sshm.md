---
outline: deep
head:
  - - meta
    - name: description
      content: "Complete sshm guide by Oktanetflow: minimalist agile CLI/TUI SSH Client for Windows with Windows Credential Manager, Split-Pane Inspector, live latency probe, and EXE Installer."
  - - meta
    - name: keywords
      content: "sshm, SSH Client Windows, TUI SSH Manager, Go SSH Client, Windows Credential Manager, Port Forwarding, SFTP, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Tools Guide: sshm — Agile CLI/TUI SSH Client for Windows - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Single-binary Go SSH client & server manager for Windows featuring secure credential storage, live TCP probes, port forwarding, and a Windows EXE Installer."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - name: "twitter:card"
      content: "summary"
  - - meta
    - name: "twitter:title"
      content: "sshm — Agile CLI/TUI SSH Client for Windows - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/tools/sshm"
---

# Tools Guide: sshm — Agile CLI/TUI SSH Client for Windows

<Badge type="tip" text="v1.0.0" /> <Badge type="info" text="Windows 10 / 11" /> <Badge type="info" text="Pure Go · Zero Dependencies" />

**`sshm`** is a single-binary CLI/TUI SSH Client and Server Manager independently built by **Oktanetflow** specifically for fast workflows on **Windows 10/11** (Windows Terminal, PowerShell 5.1/7+, CMD, VS Code) with zero external runtime dependencies (no PuTTY, WSL, Cygwin, OpenSSH binary, or `sshpass` required).

::: info Independent Project (Not a Clone of `gu1llaum-3/sshm`)
`sshm` by Oktanetflow is written from scratch in **Go (`CGO_ENABLED=0`)** using native `golang.org/x/crypto/ssh`, `pkg/sftp`, Win32 VT100 Console API, and Windows Credential Manager — distinct in architecture from `gu1llaum-3/sshm`, which wraps a local OpenSSH binary.
:::

---

## 1. Core Features

- **Agile Interactive TUI (`sshm`):**
  - **Split-Pane Host & Group Inspector (`i`):** Displays effective endpoint, inherited group defaults, auth backend, jump host, live TCP status, `#tags`, port forwards, notes, and last connection time.
  - **Live Async TCP Reachability & Latency Probe (`r`):** Non-blocking worker pool shows live `● 14ms` / `● off` indicators plus online host counts in the header.
  - **Interactive Port Forward Manager (`f`):** Add and remove Local (`-L`), Remote (`-R`), and Dynamic SOCKS5 (`-D`) tunnels directly inside the TUI.
  - **Quick Theme Switcher (`t`):** Toggle seamlessly between `minimal-dark`, `minimal-light`, and `mono`.
  - **Collapsible Server Groups & Fuzzy Search (`/`):** Organize hosts (`prod`, `staging`, `personal`) with colored badges and inherited `user`, `port`, `key`, and `jump` defaults.
- **Zero-Plaintext Credential Security:**
  - **Save Password by Default (`save_password_by_default = true`):** Passwords are never written to `hosts.toml`; they are stored automatically via **Windows Credential Manager**, **Windows DPAPI**, or an **Encrypted Vault (`Argon2id` + `AES-256-GCM`)**.
  - **Windows NTFS Owner-Only ACL:** `%APPDATA%\sshm\` is locked via Win32 DACL exclusively to the active Windows user and `SYSTEM`.
  - **Memory Hygiene:** Password buffers and DPAPI blobs are explicitly zeroed immediately after authentication.
- **Built-In Power Features:**
  - Alias-based `ProxyJump`, SFTP transfer (`sshm cp`), parallel group execution (`sshm exec @prod "uptime" --parallel`), `~/.ssh/config` & PuTTY Registry import, encrypted `.sshm.enc` backups, and PowerShell tab completion.

---

## 2. Installing on Windows

### Option 1: Windows EXE Installer (Recommended)

1. Download **`sshm-setup-1.0.0-amd64.exe`** alongside **`SHA256SUMS.txt`** from the release repository:
   [GitHub Releases — oktaaa17/sshm](https://github.com/oktaaa17/sshm/releases)
2. Verify file integrity in PowerShell before running the installer:

```powershell
Get-FileHash .\sshm-setup-1.0.0-amd64.exe -Algorithm SHA256
```

3. Run `sshm-setup-1.0.0-amd64.exe`.
   The **Inno Setup 6** installer runs per-user (`PrivilegesRequired=lowest`, no Administrator UAC prompt), installs to `%LOCALAPPDATA%\Programs\Oktanetflow\sshm`, adds `sshm` to **User PATH**, and provides a clean uninstaller.

### Option 2: Build from Source Code

```powershell
git clone https://github.com/oktaaa17/sshm.git
cd sshm
powershell -ExecutionPolicy Bypass -File scripts/build-release.ps1 -Version 1.0.0
```

### Enable PowerShell Autocomplete (Optional)

Add the following line to your PowerShell `$PROFILE`:

```powershell
sshm completion powershell | Out-String | Invoke-Expression
```

---

## 3. TUI Layout & Keybindings

```text
 sshm v1.0.0  5 hosts · 2 groups · 4 online       [?] Help [a] Add [g] Group [t] Theme [r] Probe [q] Quit
 ────────────────────────────────────────────────────────────────────────────────────────────────────────
 > search: _                                               [All] prod  staging

 ▼ prod (3)                                          │ Host — prod-api-01
   ●★ prod-api-01   root@10.0.1.12  [pw]  ● 14ms ⇄1  │ ──────────────────────────────────────────────
   ●  prod-api-02   root@10.0.1.13  [key] ● 22ms     │ Endpoint : root@10.0.1.12:22
   ●  prod-db-01    pg@10.0.1.20    [pw]  ● 31ms     │ Group    : ● prod  ★ Pinned
                                                     │ Auth     : password (Windows Credential Mgr)
 ▼ staging (2)                                       │ Jump     : via bastion-prod (inherited)
   ●  stg-web       ubuntu@10.0.2.5 [pw]  ● 45ms     │ Status   : ● Online (14ms TCP)
   ●  stg-worker    ubuntu@10.0.2.6 [pw]  ● off      │ Tags     : #api #linux
                                                     │ Tunnels  : 1 configured ([f] edit)
                                                     │   L 127.0.0.1:8080 -> 127.0.0.1:80
                                                     │ Notes    : Primary production API node
                                                     │ Last Seen: 2m ago
 ────────────────────────────────────────────────────────────────────────────────────────────────────────
 [Enter] Connect [Tab] Group [/] Search [i] Inspector [e] Edit [f] Forwards [d] Delete [p] Pin
 Copyright © 2026 Oktanetflow                          Theme: minimal-dark · Store: Windows Credential Manager
```

| Key | Action |
| :--- | :--- |
| `↑` / `↓` or `j` / `k` | Navigate host and group list |
| `Enter` | Connect to selected host (or expand/collapse group) |
| `/` | Fuzzy search (alias, IP, user, group, jump, tags, notes) |
| `Tab` / `Shift+Tab` | Switch group filter tabs |
| `Space` / `←` / `→` | Collapse / expand group |
| `i` | Toggle **Split-Pane Host Inspector** (auto-enabled at >= 100 columns) |
| `r` | Refresh **live TCP reachability & latency probe** |
| `t` | Switch UI theme (`minimal-dark` / `minimal-light` / `mono`) |
| `a` / `e` / `d` | Add / edit / delete host with stored credentials |
| `f` | Manage **Port Forwards** (`-L`, `-R`, `-D`) for selected host |
| `p` | Pin / unpin host to top of group |
| `g` | Create or edit group & inherited defaults |
| `?` / `q` | Help / Quit |

---

## 4. Daily CLI Commands

```powershell
# Launch interactive TUI
sshm

# Quick connect via alias or ad-hoc target (supports IPv4 & bracketed IPv6)
sshm prod-api
sshm ubuntu@[2001:db8::1]:2222

# Create group and host with inherited defaults
sshm group create prod --color red --default-user root --default-port 22
sshm add prod-api --host 10.0.1.12 --user root --group prod --tags api,linux

# Port forwarding (-L local, -R remote, -D dynamic SOCKS5)
sshm prod-db -L 5432:127.0.0.1:5432
sshm prod-api -D 1080

# Execute commands in parallel across an entire group
sshm exec @prod "uptime" --parallel

# Transfer files over SFTP
sshm cp .\app.zip prod-api:/opt/app/
sshm cp prod-api:/var/log/app.log .\app.log

# Import OpenSSH config or PuTTY Registry sessions
sshm import --ssh-config
sshm import --putty

# Encrypted backup & restore (Argon2id + AES-256-GCM)
sshm export backup.sshm.enc
sshm import --backup backup.sshm.enc
```

---

## 5. Security & Windows Defender Compatibility

::: tip Never Disable Windows Defender or SmartScreen
`sshm` is engineered to run safely with **Windows Security / Windows Defender fully enabled**.
Binaries are built reproducibly (`CGO_ENABLED=0 -trimpath`), **without UPX packing**, include Win32 PE VersionInfo (`Oktanetflow`) and `asInvoker` manifest metadata, and pass automated `go vet`, `govulncheck` (0 CVEs), and `gosec` (0 medium/high findings).
:::

Verify publisher metadata and binary signatures directly in PowerShell:

```powershell
(Get-Item .\sshm.exe).VersionInfo | Format-List CompanyName, ProductName, ProductVersion, LegalCopyright
Get-AuthenticodeSignature .\sshm.exe
```

---

## 6. Reference & License

- **Source Code & Releases:** [github.com/oktaaa17/sshm](https://github.com/oktaaa17/sshm)
- **License:** MIT License — **Copyright © 2026 Oktanetflow**
