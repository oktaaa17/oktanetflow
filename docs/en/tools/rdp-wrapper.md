---
outline: deep
head:
  - - meta
    - name: description
      content: "Complete guide to configuring RDP Wrapper on Windows 10/11 Home editions to enable Remote Desktop (RDP) connections."
  - - meta
    - name: keywords
      content: "RDP Wrapper, Windows Home Remote Desktop, RDP Configuration, Windows App Android, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Tools Guide: RDP Wrapper Configuration - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Step-by-step installation, rdpwrap.ini configuration update, and RDP verification using RDP Wrapper."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/tools/RDP_STATUS.png"
  - - meta
    - name: "twitter:card"
      content: "summary_large_image"
  - - meta
    - name: "twitter:title"
      content: "Tools Guide: RDP Wrapper Configuration - Oktanetflow"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/tools/rdp-wrapper"
---

# Tools Guide: RDP Wrapper Configuration

## 1. Prerequisites and Installation

### Step 1: Prerequisites

- Confirm your device runs a Windows edition without native RDP host support (such as Windows 10/11 Home Edition).

![RDP System Check](/tools/rdp_system.png)

::: info Note
If your Windows edition (such as Pro or Enterprise) already supports Remote Desktop natively, you do not need this guide.
:::

### Step 2: Installation

- Download [RDP Wrapper](https://github.com/stascorp/rdpwrap/releases/tag/v1.6.2).
- On Android, install [Windows App](https://play.google.com/store/apps/details?id=com.microsoft.rdc.androidx&hl=en) to test the RDP connection.
- Prepare the updated `.ini` configuration file from [sebaxakerhtc rdpwrap.ini](https://github.com/sebaxakerhtc/rdpwrap.ini/blob/master/rdpwrap.ini).

::: info Note
Windows Defender or Firewall may prompt a security alert during setup. Allow the executable to run after verifying the downloaded archive.
:::

#### Step 2.1: Extract and Install RDP Wrapper

Run `install.bat` as Administrator, then update the configuration file from an elevated Command Prompt:

```bash
install.bat

# Via Command Prompt (Administrator):
cd "C:\Program Files\RDP Wrapper"
notepad rdpwrap.ini
```

Replace the file contents with the updated `rdpwrap.ini` from Step 2, save the file, and restart your device.

#### Step 2.2: Verify RDP Wrapper Status

After rebooting, open `RDPConf.exe` and verify that the listener and wrapper statuses look like this:

![RDPConf Status Verification](/tools/RDP_STATUS.png)

## 3. Testing Guide

### Step 1: Retrieve Your Device IPv4 Address

1. Open **Network & Internet Settings** -> **Advanced network settings** -> **Network connections** to view active adapter details.
2. Note the **IPv4 address** of your Windows host (or run `ipconfig` in Command Prompt).

### Step 2: Connect via Windows App on Android

Open **Windows App** on your Android device and add a new PC connection:

```text
Devices > Add > PC Connections
PC NAME: <Your device IPv4 address>
```

## 4. Verification

- **Check 1:** Does Windows App connect cleanly to the Windows desktop session?
- **Check 2:** Does `RDPConf` show **Fully supported**, **Running**, and **Listening**?
