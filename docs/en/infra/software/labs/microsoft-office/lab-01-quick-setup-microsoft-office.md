---
outline: deep
head:
  - - meta
    - name: description
      content: "Quick guide to deploying Microsoft Office LTSC using the Office Deployment Tool (ODT) and Office Customization Tool XML profiles."
  - - meta
    - name: keywords
      content: "Microsoft Office, Office Deployment Tool, ODT, Office LTSC 2021, configuration.xml, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 01: Quick Setup Microsoft Office - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Generate configuration.xml and install tailored Microsoft Office suites using the Office Deployment Tool."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/infra/software/labs/microsoft-office/lab-01-quick-setup-microsoft-office"
---

# Lab 01: Quick Setup Microsoft Office

## 1. Prerequisites and Preparation

### Step 1: Prerequisites

- Download and extract the official [Office Deployment Tool (ODT)](https://www.microsoft.com/en-us/download/details.aspx?id=49117#page-top).
- Create a dedicated installation folder such as `C:\Install Office`.

### Step 2: Generate the Configuration XML

- Open [Office Customization Tool](https://config.office.com/deploymentsettings) and configure your deployment profile:

```text
Architecture     : 64-bit (x64)
Office Suite     : Office LTSC Professional Plus 2021
Apps             : Toggle OFF any applications you do not need
Primary Language : English (United States)
Export Format    : Office Open XML Format (configuration.xml)
```

::: info Note
Ensure both `configuration.xml` and the extracted ODT `setup.exe` reside inside `C:\Install Office`.
:::

#### Step 2.1: Download and Run Installer

Open Command Prompt as Administrator and run:

```bash
cd "C:\Install Office"
setup /download configuration.xml
setup /configure configuration.xml
```

## 2. Verification

- **Check 1:** Are both `configuration.xml` and `setup.exe` present in `C:\Install Office`?
- **Check 2:** Did Office complete installation cleanly and launch from the Start Menu?
