import { defineConfig } from "vitepress";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  title: "Oktanetflow",
  cleanUrls: true,
  lastUpdated: true,
  ignoreDeadLinks: false,
  srcExclude: [
    "**/templates/**",
    "**/specs/**",
    "**/__tests__/**",
    "**/vitest.config.ts",
  ],

  head: [
    ["link", { rel: "icon", type: "image/png", href: "/oktanetflow.png" }],
    ["link", { rel: "preload", as: "image", href: "/oktanetflow.png", fetchpriority: "high" }],
    [
      "script",
      {},
      `(() => {
        try {
          const raw = localStorage.getItem('oktanetflow:appearance:v1');
          if (!raw) return;
          const p = JSON.parse(raw);
          const root = document.documentElement;
          if (p.theme) root.setAttribute('data-theme-preset', p.theme);
          if (p.font) root.setAttribute('data-font-preset', p.font);
          if (p.mono) root.setAttribute('data-mono-preset', p.mono);
          const scaleMap = { '95': '0.95', '100': '1', '110': '1.1', '120': '1.2' };
          if (p.scale && scaleMap[p.scale]) root.style.setProperty('--okt-doc-font-scale', scaleMap[p.scale]);
        } catch {}
      })();`,
    ],
  ],

  themeConfig: {
    logo: "/oktanetflow.png",
    siteTitle: "Oktanetflow",
    search: {
      provider: "local",
      options: {
        locales: {
          root: {
            translations: {
              button: {
                buttonText: "Cari",
                buttonAriaLabel: "Cari dokumentasi",
              },
              modal: {
                noResultsText: "Tidak ada hasil untuk",
                resetButtonTitle: "Hapus pencarian",
                footer: {
                  selectText: "untuk memilih",
                  navigateText: "untuk navigasi",
                  closeText: "untuk menutup",
                },
              },
            },
          },
        },
      },
    },
    socialLinks: [
      {
        icon: "github",
        link: "https://github.com/Dimas-oktavian17/oktanetflow",
      },
    ],
  },

  locales: {
    root: {
      label: "Indonesia",
      lang: "id-ID",
      description: "Ringkasan Pengetahuan Jaringan & Visualisasi Interaktif",
      themeConfig: {
        lastUpdated: {
          text: "Terakhir diperbarui",
          formatOptions: { dateStyle: "medium", timeStyle: "medium" },
        },
        docFooter: {
          prev: "Halaman sebelumnya",
          next: "Halaman berikutnya",
        },
        outline: {
          label: "Daftar isi",
          level: [2, 3],
        },
        returnToTopLabel: "Kembali ke atas",
        sidebarMenuLabel: "Menu",
        darkModeSwitchLabel: "Tampilan",
        lightModeSwitchTitle: "Ubah ke tema terang",
        darkModeSwitchTitle: "Ubah ke tema gelap",
        langMenuLabel: "Pilih bahasa",

        // ─── NAV (ID) ─────────────────────────────────────────────────────────
        nav: [
          {
            text: "Panduan",
            activeMatch: "^/guide/",
            items: [{ text: "Ringkasan Panduan", link: "/guide/introduction" }],
          },
          {
            text: "Ekosistem",
            activeMatch: "^/ecosystem/",
            items: [
              { text: "Ringkasan Ekosistem", link: "/ecosystem/index" },
              {
                text: "Berdasarkan Perangkat",
                items: [
                  { text: "Cisco Mastery", link: "/ecosystem/cisco/index" },
                  {
                    text: "MikroTik Essentials",
                    link: "/ecosystem/mikrotik/index",
                  },
                  { text: "Juniper Lab", link: "/ecosystem/juniper/index" },
                  { text: "Ruijie Lab", link: "/ecosystem/ruijie/index" },
                ],
              },
            ],
          },
          {
            text: "Infrastruktur",
            activeMatch: "^/infra/",
            items: [
              { text: "Ringkasan Infrastruktur", link: "/infra/index" },
              {
                text: "Kategori",
                items: [
                  { text: "Linux & Shell", link: "/infra/linux/index" },
                  { text: "Virtualisasi & Cloud", link: "/infra/vm/index" },
                  { text: "Manajemen Server", link: "/infra/server/index" },
                  { text: "Perangkat Keras", link: "/infra/hardware/index" },
                  {
                    text: "Perangkat Lunak & Utilitas",
                    link: "/infra/software/index",
                  },
                ],
              },
            ],
          },
          {
            text: "Alat",
            activeMatch: "^/tools/",
            items: [
              { text: "Daftar Alat", link: "/tools/index" },
              {
                text: "Utilitas",
                items: [
                  { text: "Kalkulator VLSM", link: "/tools/vlsm" },
                  { text: "Komparator CLI", link: "/tools/cli-reference" },
                  { text: "Kamus Pemula", link: "/tools/glossary" },
                  { text: "RDP Wrapper", link: "/tools/rdp-wrapper" },
                  {
                    text: "Bootable USB Installer",
                    link: "/tools/bootable-usb",
                  },
                  { text: "sshm (SSH Manager)", link: "/tools/sshm" },
                ],
              },
            ],
          },
          {
            text: "Tentang",
            activeMatch: "^/about/",
            items: [
              { text: "Tentang Oktanetflow", link: "/about/index" },
              { text: "Tentang Proyek", link: "/about/project" },
              { text: "Tim Pengembang", link: "/about/team" },
              { text: "Catatan Perubahan", link: "/about/changelog" },
              { text: "Dukung / Donasi QRIS", link: "/about/support" },
            ],
          },
        ],

        // ─── SIDEBAR (ID) ─────────────────────────────────────────────────────
        sidebar: {
          "/guide/": [
            {
              text: "Memulai",
              items: [{ text: "Pengenalan", link: "/guide/introduction" }],
            },
            {
              text: "Dasar-Dasar",
              items: [
                { text: "Konsep TCP/UDP", link: "/guide/essentials/tcp-udp" },
              ],
            },
            {
              text: "Layer 2",
              items: [
                {
                  text: "Konsep Switch",
                  link: "/guide/layer-2/switch-concept",
                },
                { text: "Konsep VLAN", link: "/guide/layer-2/vlans" },
                { text: "STP (Spanning Tree)", link: "/guide/layer-2/stp" },
              ],
            },
            {
              text: "Layer 3",
              items: [
                { text: "Konsep Routing", link: "/guide/layer-3/routing" },
                {
                  text: "Static Routing",
                  link: "/guide/layer-3/static-routing",
                },
                {
                  text: "Dynamic Routing",
                  link: "/guide/layer-3/dynamic-routing",
                },
              ],
            },
          ],

          "/ecosystem/": [
            {
              text: "Ringkasan Ekosistem",
              items: [
                { text: "Ringkasan", link: "/ecosystem/index" },
                { text: "Cisco Mastery", link: "/ecosystem/cisco/index" },
                {
                  text: "MikroTik Essentials",
                  link: "/ecosystem/mikrotik/index",
                },
                { text: "Juniper Lab", link: "/ecosystem/juniper/index" },
                { text: "Ruijie Lab", link: "/ecosystem/ruijie/index" },
              ],
            },
          ],

          "/ecosystem/cisco/": [
            {
              text: "Cisco Mastery",
              collapsed: false,
              items: [{ text: "Pengenalan", link: "/ecosystem/cisco/index" }],
            },
            {
              base: "/ecosystem/cisco/labs/",
              text: "Lab Jaringan",
              collapsed: false,
              items: [
                {
                  text: "Switch",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Dasar Switch",
                      link: "switch/lab-01-basic-switch",
                    },
                  ],
                },
                {
                  text: "VLAN",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Dasar VLAN & Trunking",
                      link: "vlan/lab-01-basic-vlan-trunking",
                    },
                    {
                      text: "Lab 02: Dasar VLAN ROAS",
                      link: "vlan/lab-02-vlan-roas",
                    },
                  ],
                },
                {
                  text: "Router",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Dasar Static Routing",
                      link: "routers/lab-01-static-routing",
                    },
                    {
                      text: "Lab 02: Dasar Dynamic Routing",
                      link: "routers/lab-02-dynamic-routing-basic",
                    },
                    {
                      text: "Lab 03: Dynamic Routing Menengah",
                      link: "routers/lab-03-dynamic-routing-intermediate",
                    },
                    {
                      text: "Lab 04: Dasar Dynamic-Static Routing",
                      link: "routers/lab-04-dynamic-static-routing-basic",
                    },
                  ],
                },
              ],
            },
          ],

          "/ecosystem/mikrotik/": [
            {
              text: "MikroTik Essentials",
              collapsed: false,
              items: [
                { text: "Pengenalan", link: "/ecosystem/mikrotik/index" },
              ],
            },
            {
              base: "/ecosystem/mikrotik/labs/",
              text: "Lab Jaringan",
              collapsed: false,
              items: [
                {
                  text: "Capstone",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Dasar Capstone (VLAN, OSPF, DHCP, dll.)",
                      link: "capstone/lab-01-basic-capstone",
                    },
                  ],
                },
                {
                  text: "VLAN",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Dasar VLAN & Trunking",
                      link: "vlan/lab-01-basic-vlan-trunking",
                    },
                  ],
                },
                {
                  text: "Router",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Dasar Static Routing",
                      link: "routers/lab-01-static-routing",
                    },
                    {
                      text: "Lab 02: Dasar Dynamic Routing",
                      link: "routers/lab-02-dynamic-routing-basic",
                    },
                  ],
                },
              ],
            },
          ],

          "/ecosystem/juniper/": [
            {
              text: "Juniper Lab",
              collapsed: false,
              items: [{ text: "Pengenalan", link: "/ecosystem/juniper/index" }],
            },
            {
              base: "/ecosystem/juniper/labs/",
              text: "Lab Jaringan",
              collapsed: false,
              items: [
                {
                  text: "VLAN",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Dasar VLAN & Trunking",
                      link: "vlan/lab-01-basic-vlan-trunking",
                    },
                  ],
                },
                {
                  text: "Routers",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Point-to-Point Routing",
                      link: "routers/lab-01-junos-ptp-routing",
                    },
                    {
                      text: "Lab 02: OSPF Single-Area",
                      link: "routers/lab-02-junos-ospf-single-area",
                    },
                  ],
                },
                {
                  text: "Security & Policy",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Firewall Filters",
                      link: "security/lab-01-junos-firewall-filters",
                    },
                  ],
                },
              ],
            },
          ],

          "/ecosystem/ruijie/": [
            {
              text: "Ruijie Lab",
              collapsed: false,
              items: [{ text: "Pengenalan", link: "/ecosystem/ruijie/index" }],
            },
            {
              base: "/ecosystem/ruijie/labs/",
              text: "Lab Jaringan",
              collapsed: false,
              items: [
                {
                  text: "VLAN",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Dasar VLAN & Trunking",
                      link: "vlan/lab-01-basic-vlan-trunking",
                    },
                  ],
                },
              ],
            },
          ],

          "/infra/": [
            {
              text: "Ringkasan Infrastruktur",
              items: [
                { text: "Ringkasan", link: "/infra/index" },
                { text: "Linux & Shell", link: "/infra/linux/index" },
                { text: "Virtualisasi & Cloud", link: "/infra/vm/index" },
                { text: "Manajemen Server", link: "/infra/server/index" },
                { text: "Perangkat Keras", link: "/infra/hardware/index" },
                {
                  text: "Perangkat Lunak & Utilitas",
                  link: "/infra/software/index",
                },
              ],
            },
          ],

          "/infra/linux/": [
            {
              text: "Linux & Shell",
              collapsed: false,
              items: [{ text: "Ringkasan", link: "/infra/linux/index" }],
            },
            {
              text: "Praktikum",
              collapsed: false,
              items: [
                {
                  text: "Bash",
                  collapsed: false,
                  items: [
                    {
                      text: "Ringkasan Bash",
                      link: "/infra/linux/labs/bash/index",
                    },
                    {
                      text: "Lab 01: Pembuatan Cepat VM di Proxmox",
                      link: "/infra/linux/labs/bash/lab-01-quick-vm-create-in-proxmox",
                    },
                    {
                      text: "Lab 02: Profiler Latensi Web",
                      link: "/infra/linux/labs/bash/lab-02-bash-scripting-web-latency-profiler",
                    },
                    {
                      text: "Proxmox Bash",
                      collapsed: false,
                      items: [
                        {
                          text: "Ringkasan Proxmox Bash",
                          link: "/infra/linux/labs/bash/proxmox-bash/index",
                        },
                        {
                          text: "Lab 01: Pemindaian Spesifikasi Server Proxmox",
                          link: "/infra/linux/labs/bash/proxmox-bash/lab-01-quick-proxmox-server-specs-scanning",
                        },
                        {
                          text: "Lab 02: Pull Backup Proxmox Cepat",
                          link: "/infra/linux/labs/bash/proxmox-bash/lab-02-quick-proxmox-pull-backup",
                        },
                        {
                          text: "Lab 03: Restore Proxmox Cepat",
                          link: "/infra/linux/labs/bash/proxmox-bash/lab-03-quick-proxmox-restore",
                        },
                        {
                          text: "Lab 04: Proxmox Backup TUI",
                          link: "/infra/linux/labs/bash/proxmox-bash/lab-04-quick-proxmox-backup-tui",
                        },
                        {
                          text: "Lab 05: Inspektor QPA Proxmox",
                          link: "/infra/linux/labs/bash/proxmox-bash/lab-05-quick-proxmox-qpa-inspector",
                        },
                        {
                          text: "Lab 06: Pembuat VM Proxmox TUI",
                          link: "/infra/linux/labs/bash/proxmox-bash/lab-06-quick-proxmox-vm-creator-tui",
                        },
                      ],
                    },
                  ],
                },
                {
                  text: "SSH",
                  collapsed: false,
                  items: [
                    {
                      text: "Pengaturan SSH",
                      link: "/infra/linux/labs/ssh/index",
                    },
                  ],
                },
                {
                  text: "Ubuntu Server",
                  collapsed: false,
                  items: [
                    {
                      text: "Ringkasan Ubuntu",
                      link: "/infra/linux/labs/ubuntu/index",
                    },
                    {
                      text: "Lab 01: Konfigurasi Perangkat Keras Lama",
                      link: "/infra/linux/labs/ubuntu/lab-01-quick-ubuntu-2404-configuration-for-oldest-hardware",
                    },
                    {
                      text: "Lab 02: Ubah Kata Sandi Root",
                      link: "/infra/linux/labs/ubuntu/lab-02-change-root-password",
                    },
                    {
                      text: "Lab 03: Ubah Jaringan & Nameserver",
                      link: "/infra/linux/labs/ubuntu/lab-03-change-network-and-nameserver",
                    },
                  ],
                },
              ],
            },
          ],

          "/infra/vm/": [
            {
              text: "Virtualisasi & Cloud",
              collapsed: false,
              items: [{ text: "Ringkasan", link: "/infra/vm/index" }],
            },
            {
              text: "Praktikum",
              collapsed: false,
              base: "/infra/vm/labs/",
              items: [
                {
                  text: "Proxmox",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: MikroTik di Proxmox",
                      link: "proxmox/lab-01-mikrotik-on-proxmox",
                    },
                    {
                      text: "Lab 02: Ubuntu Cloud di Proxmox",
                      link: "proxmox/lab-02-ubuntu-cloud-on-proxmox",
                    },
                    {
                      text: "Lab 03: Pengaturan Jaringan AlmaLinux",
                      link: "proxmox/lab-03-almalinux-network-setup",
                    },
                  ],
                },
                {
                  text: "Otomasi Proxmox",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Pemantauan Backup",
                      link: "proxmox-automation/lab-01-proxmox-automation-backup-monitoring",
                    },
                  ],
                },
              ],
            },
          ],

          "/infra/server/": [
            {
              text: "Manajemen Server",
              collapsed: false,
              items: [{ text: "Ringkasan", link: "/infra/server/index" }],
            },
            {
              text: "Praktikum",
              collapsed: false,
              base: "/infra/server/labs/",
              items: [
                {
                  text: "Dell PowerEdge R620/R630",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Pengaturan Jaringan & Proxmox",
                      link: "dell-r620-r630/lab-01-quick-setup-network-and-proxmox",
                    },
                    {
                      text: "Lab 02: Persiapan ISO Debian",
                      link: "dell-r620-r630/lab-02-quick-setup-debian-iso",
                    },
                    {
                      text: "Lab 03: Inisialisasi Penyimpanan SSD/SATA",
                      link: "dell-r620-r630/lab-03-initialize-storage-ssd-sata",
                    },
                  ],
                },
              ],
            },
          ],

          "/infra/hardware/": [
            {
              text: "Perangkat Keras",
              collapsed: false,
              items: [{ text: "Ringkasan", link: "/infra/hardware/index" }],
            },
          ],

          "/infra/software/": [
            {
              text: "Perangkat Lunak",
              collapsed: false,
              items: [{ text: "Ringkasan", link: "/infra/software/index" }],
            },
            {
              text: "Praktikum",
              collapsed: false,
              base: "/infra/software/labs/",
              items: [
                {
                  text: "Microsoft Office",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Instalasi Cepat Microsoft Office",
                      link: "microsoft-office/lab-01-quick-setup-microsoft-office",
                    },
                  ],
                },
                {
                  text: "Konversi Partisi",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Konversi Partisi Disk",
                      link: "conversion-partition/lab-01-quick-setup-conversion-partition",
                    },
                  ],
                },
                {
                  text: "OpenVPN",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Pengaturan Cepat OpenVPN",
                      link: "open-vpn/lab-01-quick-setup-open-vpn",
                    },
                  ],
                },
                {
                  text: "SPSS & AMOS",
                  collapsed: false,
                  items: [
                    {
                      text: "Ringkasan",
                      link: "spss-amos-crack/index",
                    },
                    {
                      text: "Lab 01: Instalasi Cepat SPSS & AMOS",
                      link: "spss-amos-crack/lab-01-quick-setup-spss-amos",
                    },
                  ],
                },
              ],
            },
          ],

          "/tools/": [
            {
              text: "Alat & Utilitas",
              collapsed: false,
              items: [
                { text: "Ringkasan", link: "/tools/index" },
                { text: "Kalkulator VLSM", link: "/tools/vlsm" },
                { text: "Komparator CLI", link: "/tools/cli-reference" },
                { text: "Kamus Pemula", link: "/tools/glossary" },
                { text: "RDP Wrapper", link: "/tools/rdp-wrapper" },
                { text: "Bootable USB Installer", link: "/tools/bootable-usb" },
                { text: "sshm (SSH Manager)", link: "/tools/sshm" },
              ],
            },
          ],

          "/about/": [
            {
              text: "Tentang Oktanetflow",
              collapsed: false,
              items: [
                { text: "Ringkasan", link: "/about/index" },
                { text: "Tentang Proyek", link: "/about/project" },
                { text: "Tim Pengembang", link: "/about/team" },
                { text: "Catatan Perubahan", link: "/about/changelog" },
                { text: "Dukung / Donasi QRIS", link: "/about/support" },
              ],
            },
          ],
        },

        footer: {
          message: "Oktanetflow v2.0.0 · net.oktaflow.web.id",
          copyright: `Hak Cipta © ${new Date().getFullYear()} Oktanetflow`,
        },
      },
    },

    en: {
      label: "English",
      lang: "en-US",
      link: "/en/",
      description: "Personal Knowledge Summary & Network Visualization",
      themeConfig: {
        lastUpdated: {
          text: "Last updated",
          formatOptions: { dateStyle: "medium", timeStyle: "medium" },
        },
        docFooter: {
          prev: "Previous page",
          next: "Next page",
        },
        outline: {
          label: "On this page",
          level: [2, 3],
        },
        returnToTopLabel: "Return to top",
        sidebarMenuLabel: "Menu",
        darkModeSwitchLabel: "Appearance",
        lightModeSwitchTitle: "Switch to light theme",
        darkModeSwitchTitle: "Switch to dark theme",
        langMenuLabel: "Change language",

        // ─── NAV (EN) ─────────────────────────────────────────────────────────
        nav: [
          {
            text: "Docs",
            activeMatch: "^/en/guide/",
            items: [{ text: "Guide Overview", link: "/en/guide/introduction" }],
          },
          {
            text: "Ecosystem",
            activeMatch: "^/en/ecosystem/",
            items: [
              { text: "Ecosystem Overview", link: "/en/ecosystem/index" },
              {
                text: "Device Based",
                items: [
                  { text: "Cisco Mastery", link: "/en/ecosystem/cisco/index" },
                  {
                    text: "MikroTik Essentials",
                    link: "/en/ecosystem/mikrotik/index",
                  },
                  { text: "Juniper Lab", link: "/en/ecosystem/juniper/index" },
                  { text: "Ruijie Lab", link: "/en/ecosystem/ruijie/index" },
                ],
              },
            ],
          },
          {
            text: "Infra",
            activeMatch: "^/en/infra/",
            items: [
              { text: "Infra Overview", link: "/en/infra/index" },
              {
                text: "Categories",
                items: [
                  { text: "Linux & Shell", link: "/en/infra/linux/index" },
                  {
                    text: "Virtualization & Cloud",
                    link: "/en/infra/vm/index",
                  },
                  { text: "Server Management", link: "/en/infra/server/index" },
                  { text: "Hardware", link: "/en/infra/hardware/index" },
                  {
                    text: "Software & Utilities",
                    link: "/en/infra/software/index",
                  },
                ],
              },
            ],
          },
          {
            text: "Tools",
            activeMatch: "^/en/tools/",
            items: [
              { text: "Tools Overview", link: "/en/tools/index" },
              {
                text: "Utilities",
                items: [
                  { text: "VLSM Calculator", link: "/en/tools/vlsm" },
                  { text: "CLI Comparator", link: "/en/tools/cli-reference" },
                  { text: "Glossary", link: "/en/tools/glossary" },
                  { text: "RDP Wrapper", link: "/en/tools/rdp-wrapper" },
                  {
                    text: "Bootable USB Installer",
                    link: "/en/tools/bootable-usb",
                  },
                  { text: "sshm (SSH Manager)", link: "/en/tools/sshm" },
                ],
              },
            ],
          },
          {
            text: "About",
            activeMatch: "^/en/about/",
            items: [
              { text: "About Oktanetflow", link: "/en/about/index" },
              { text: "The Project", link: "/en/about/project" },
              { text: "Team", link: "/en/about/team" },
              { text: "Changelog", link: "/en/about/changelog" },
              { text: "Support / QRIS", link: "/en/about/support" },
            ],
          },
        ],

        // ─── SIDEBAR (EN) ─────────────────────────────────────────────────────
        sidebar: {
          "/en/guide/": [
            {
              text: "Getting Started",
              items: [{ text: "Introduction", link: "/en/guide/introduction" }],
            },
            {
              text: "Essentials",
              items: [
                {
                  text: "TCP/UDP Concepts",
                  link: "/en/guide/essentials/tcp-udp",
                },
              ],
            },
            {
              text: "Layer 2",
              items: [
                {
                  text: "Switch Concepts",
                  link: "/en/guide/layer-2/switch-concept",
                },
                { text: "VLANs", link: "/en/guide/layer-2/vlans" },
                { text: "STP (Spanning Tree)", link: "/en/guide/layer-2/stp" },
              ],
            },
            {
              text: "Layer 3",
              items: [
                { text: "Routing Concepts", link: "/en/guide/layer-3/routing" },
                {
                  text: "Static Routing",
                  link: "/en/guide/layer-3/static-routing",
                },
                {
                  text: "Dynamic Routing",
                  link: "/en/guide/layer-3/dynamic-routing",
                },
              ],
            },
          ],

          "/en/ecosystem/": [
            {
              text: "Ecosystem Overview",
              items: [
                { text: "Overview", link: "/en/ecosystem/index" },
                { text: "Cisco Mastery", link: "/en/ecosystem/cisco/index" },
                {
                  text: "MikroTik Essentials",
                  link: "/en/ecosystem/mikrotik/index",
                },
                { text: "Juniper Lab", link: "/en/ecosystem/juniper/index" },
                { text: "Ruijie Lab", link: "/en/ecosystem/ruijie/index" },
              ],
            },
          ],

          "/en/ecosystem/cisco/": [
            {
              text: "Cisco Mastery",
              collapsed: false,
              items: [
                { text: "Introduction", link: "/en/ecosystem/cisco/index" },
              ],
            },
            {
              base: "/en/ecosystem/cisco/labs/",
              text: "Network Labs",
              collapsed: false,
              items: [
                {
                  text: "Switches",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Basic Switch",
                      link: "switch/lab-01-basic-switch",
                    },
                  ],
                },
                {
                  text: "VLANs",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Basic VLAN & Trunking",
                      link: "vlan/lab-01-basic-vlan-trunking",
                    },
                    {
                      text: "Lab 02: Basic VLAN ROAS",
                      link: "vlan/lab-02-vlan-roas",
                    },
                  ],
                },
                {
                  text: "Routers",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Static Routing Basics",
                      link: "routers/lab-01-static-routing",
                    },
                    {
                      text: "Lab 02: Dynamic Routing Basic",
                      link: "routers/lab-02-dynamic-routing-basic",
                    },
                    {
                      text: "Lab 03: Dynamic Routing Intermediate",
                      link: "routers/lab-03-dynamic-routing-intermediate",
                    },
                    {
                      text: "Lab 04: Dynamic-Static Routing Basic",
                      link: "routers/lab-04-dynamic-static-routing-basic",
                    },
                  ],
                },
              ],
            },
          ],

          "/en/ecosystem/mikrotik/": [
            {
              text: "MikroTik Essentials",
              collapsed: false,
              items: [
                { text: "Introduction", link: "/en/ecosystem/mikrotik/index" },
              ],
            },
            {
              base: "/en/ecosystem/mikrotik/labs/",
              text: "Network Labs",
              collapsed: false,
              items: [
                {
                  text: "Capstone",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Basic Capstone (VLAN, OSPF, DHCP, etc.)",
                      link: "capstone/lab-01-basic-capstone",
                    },
                  ],
                },
                {
                  text: "VLANs",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Basic VLAN & Trunking",
                      link: "vlan/lab-01-basic-vlan-trunking",
                    },
                  ],
                },
                {
                  text: "Routers",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Static Routing Basics",
                      link: "routers/lab-01-static-routing",
                    },
                    {
                      text: "Lab 02: Dynamic Routing Basic",
                      link: "routers/lab-02-dynamic-routing-basic",
                    },
                  ],
                },
              ],
            },
          ],

          "/en/ecosystem/juniper/": [
            {
              text: "Juniper Lab",
              collapsed: false,
              items: [
                { text: "Introduction", link: "/en/ecosystem/juniper/index" },
              ],
            },
            {
              base: "/en/ecosystem/juniper/labs/",
              text: "Network Labs",
              collapsed: false,
              items: [
                {
                  text: "VLANs",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Basic VLAN & Trunking",
                      link: "vlan/lab-01-basic-vlan-trunking",
                    },
                  ],
                },
                {
                  text: "Routers",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Point-to-Point Routing",
                      link: "routers/lab-01-junos-ptp-routing",
                    },
                    {
                      text: "Lab 02: OSPF Single-Area",
                      link: "routers/lab-02-junos-ospf-single-area",
                    },
                  ],
                },
                {
                  text: "Security & Policy",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Firewall Filters",
                      link: "security/lab-01-junos-firewall-filters",
                    },
                  ],
                },
              ],
            },
          ],

          "/en/ecosystem/ruijie/": [
            {
              text: "Ruijie Lab",
              collapsed: false,
              items: [
                { text: "Introduction", link: "/en/ecosystem/ruijie/index" },
              ],
            },
            {
              base: "/en/ecosystem/ruijie/labs/",
              text: "Network Labs",
              collapsed: false,
              items: [
                {
                  text: "VLANs",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Basic VLAN & Trunking",
                      link: "vlan/lab-01-basic-vlan-trunking",
                    },
                  ],
                },
              ],
            },
          ],

          "/en/infra/": [
            {
              text: "Infrastructure Overview",
              items: [
                { text: "Overview", link: "/en/infra/index" },
                { text: "Linux & Shell", link: "/en/infra/linux/index" },
                { text: "Virtualization & Cloud", link: "/en/infra/vm/index" },
                { text: "Server Management", link: "/en/infra/server/index" },
                { text: "Hardware", link: "/en/infra/hardware/index" },
                {
                  text: "Software & Utilities",
                  link: "/en/infra/software/index",
                },
              ],
            },
          ],

          "/en/infra/linux/": [
            {
              text: "Linux & Shell",
              collapsed: false,
              items: [{ text: "Overview", link: "/en/infra/linux/index" }],
            },
            {
              text: "Labs",
              collapsed: false,
              items: [
                {
                  text: "Bash",
                  collapsed: false,
                  items: [
                    {
                      text: "Bash Overview",
                      link: "/en/infra/linux/labs/bash/index",
                    },
                    {
                      text: "Lab 01: Quick VM Create in Proxmox",
                      link: "/en/infra/linux/labs/bash/lab-01-quick-vm-create-in-proxmox",
                    },
                    {
                      text: "Lab 02: Web Latency Profiler",
                      link: "/en/infra/linux/labs/bash/lab-02-bash-scripting-web-latency-profiler",
                    },
                    {
                      text: "Proxmox Bash",
                      collapsed: false,
                      items: [
                        {
                          text: "Proxmox Bash Overview",
                          link: "/en/infra/linux/labs/bash/proxmox-bash/index",
                        },
                        {
                          text: "Lab 01: Quick Server Specs Scanning",
                          link: "/en/infra/linux/labs/bash/proxmox-bash/lab-01-quick-proxmox-server-specs-scanning",
                        },
                        {
                          text: "Lab 02: Quick Pull Backup",
                          link: "/en/infra/linux/labs/bash/proxmox-bash/lab-02-quick-proxmox-pull-backup",
                        },
                        {
                          text: "Lab 03: Quick Proxmox Restore",
                          link: "/en/infra/linux/labs/bash/proxmox-bash/lab-03-quick-proxmox-restore",
                        },
                        {
                          text: "Lab 04: Quick Proxmox Backup TUI",
                          link: "/en/infra/linux/labs/bash/proxmox-bash/lab-04-quick-proxmox-backup-tui",
                        },
                        {
                          text: "Lab 05: Quick Proxmox QPA Inspector",
                          link: "/en/infra/linux/labs/bash/proxmox-bash/lab-05-quick-proxmox-qpa-inspector",
                        },
                        {
                          text: "Lab 06: Quick Proxmox VM Creator TUI",
                          link: "/en/infra/linux/labs/bash/proxmox-bash/lab-06-quick-proxmox-vm-creator-tui",
                        },
                      ],
                    },
                  ],
                },
                {
                  text: "SSH",
                  collapsed: false,
                  items: [
                    {
                      text: "SSH Setup",
                      link: "/en/infra/linux/labs/ssh/index",
                    },
                  ],
                },
                {
                  text: "Ubuntu Server",
                  collapsed: false,
                  items: [
                    {
                      text: "Ubuntu Overview",
                      link: "/en/infra/linux/labs/ubuntu/index",
                    },
                    {
                      text: "Lab 01: Config for Oldest Hardware",
                      link: "/en/infra/linux/labs/ubuntu/lab-01-quick-ubuntu-2404-configuration-for-oldest-hardware",
                    },
                    {
                      text: "Lab 02: Change Root Password",
                      link: "/en/infra/linux/labs/ubuntu/lab-02-change-root-password",
                    },
                    {
                      text: "Lab 03: Change Network & Nameserver",
                      link: "/en/infra/linux/labs/ubuntu/lab-03-change-network-and-nameserver",
                    },
                  ],
                },
              ],
            },
          ],

          "/en/infra/vm/": [
            {
              text: "Virtualization & Cloud",
              collapsed: false,
              items: [{ text: "Overview", link: "/en/infra/vm/index" }],
            },
            {
              text: "Labs",
              collapsed: false,
              base: "/en/infra/vm/labs/",
              items: [
                {
                  text: "Proxmox",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: MikroTik on Proxmox",
                      link: "proxmox/lab-01-mikrotik-on-proxmox",
                    },
                    {
                      text: "Lab 02: Ubuntu Cloud on Proxmox",
                      link: "proxmox/lab-02-ubuntu-cloud-on-proxmox",
                    },
                    {
                      text: "Lab 03: AlmaLinux Network Setup",
                      link: "proxmox/lab-03-almalinux-network-setup",
                    },
                  ],
                },
                {
                  text: "Proxmox Automation",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Backup Monitoring",
                      link: "proxmox-automation/lab-01-proxmox-automation-backup-monitoring",
                    },
                  ],
                },
              ],
            },
          ],

          "/en/infra/server/": [
            {
              text: "Server Management",
              collapsed: false,
              items: [{ text: "Overview", link: "/en/infra/server/index" }],
            },
            {
              text: "Labs",
              collapsed: false,
              base: "/en/infra/server/labs/",
              items: [
                {
                  text: "Dell PowerEdge R620/R630",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Quick Setup Network & Proxmox",
                      link: "dell-r620-r630/lab-01-quick-setup-network-and-proxmox",
                    },
                    {
                      text: "Lab 02: Quick Setup Debian ISO",
                      link: "dell-r620-r630/lab-02-quick-setup-debian-iso",
                    },
                    {
                      text: "Lab 03: Initialize Storage SSD/SATA",
                      link: "dell-r620-r630/lab-03-initialize-storage-ssd-sata",
                    },
                  ],
                },
              ],
            },
          ],

          "/en/infra/hardware/": [
            {
              text: "Hardware",
              collapsed: false,
              items: [{ text: "Overview", link: "/en/infra/hardware/index" }],
            },
          ],

          "/en/infra/software/": [
            {
              text: "Software",
              collapsed: false,
              items: [{ text: "Overview", link: "/en/infra/software/index" }],
            },
            {
              text: "Labs",
              collapsed: false,
              base: "/en/infra/software/labs/",
              items: [
                {
                  text: "Microsoft Office",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Quick Setup Microsoft Office",
                      link: "microsoft-office/lab-01-quick-setup-microsoft-office",
                    },
                  ],
                },
                {
                  text: "Conversion Partition",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Quick Setup Conversion Partition",
                      link: "conversion-partition/lab-01-quick-setup-conversion-partition",
                    },
                  ],
                },
                {
                  text: "OpenVPN",
                  collapsed: false,
                  items: [
                    {
                      text: "Lab 01: Quick Setup OpenVPN",
                      link: "open-vpn/lab-01-quick-setup-open-vpn",
                    },
                  ],
                },
                {
                  text: "SPSS & AMOS",
                  collapsed: false,
                  items: [
                    {
                      text: "Overview",
                      link: "spss-amos-crack/index",
                    },
                    {
                      text: "Lab 01: Quick Setup SPSS & AMOS",
                      link: "spss-amos-crack/lab-01-quick-setup-spss-amos",
                    },
                  ],
                },
              ],
            },
          ],

          "/en/tools/": [
            {
              text: "Tools & Utilities",
              collapsed: false,
              items: [
                { text: "Overview", link: "/en/tools/index" },
                { text: "VLSM Calculator", link: "/en/tools/vlsm" },
                { text: "CLI Comparator", link: "/en/tools/cli-reference" },
                { text: "Glossary", link: "/en/tools/glossary" },
                { text: "RDP Wrapper", link: "/en/tools/rdp-wrapper" },
                {
                  text: "Bootable USB Installer",
                  link: "/en/tools/bootable-usb",
                },
                { text: "sshm (SSH Manager)", link: "/en/tools/sshm" },
              ],
            },
          ],

          "/en/about/": [
            {
              text: "About Oktanetflow",
              collapsed: false,
              items: [
                { text: "Overview", link: "/en/about/index" },
                { text: "The Project", link: "/en/about/project" },
                { text: "Team", link: "/en/about/team" },
                { text: "Changelog", link: "/en/about/changelog" },
                { text: "Support / QRIS", link: "/en/about/support" },
              ],
            },
          ],
        },

        footer: {
          message: "Oktanetflow v2.0.0 · net.oktaflow.web.id",
          copyright: `Copyright © ${new Date().getFullYear()} Oktanetflow`,
        },
      },
    },
  },

  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: { "@": fileURLToPath(new URL("../", import.meta.url)) },
    },
    define: {
      __CURRENT_SUBDOMAIN__: JSON.stringify("net"),
    },
  },
});
