import { createFieldConfig } from "../../../docs/.vitepress/shared/createFieldConfig";

export default createFieldConfig("sys", {
  navId: [
    { text: "Panduan", activeMatch: "^/guide/", items: [{ text: "Ringkasan Panduan", link: "/guide/introduction" }] },
    { text: "Ekosistem", activeMatch: "^/ecosystem/", items: [{ text: "Ringkasan", link: "/ecosystem/index" }] },
    { text: "Otomasi", activeMatch: "^/automation/", items: [{ text: "Ringkasan", link: "/automation/index" }] },
    { text: "Alat", activeMatch: "^/tools/", items: [{ text: "Daftar Alat", link: "/tools/index" }, { text: "Kamus Pemula", link: "/tools/glossary" }, { text: "Komparator CLI", link: "/tools/cli-reference" },] },
    { text: "Tentang", activeMatch: "^/about/", items: [{ text: "Ringkasan", link: "/about/index" }, { text: "Tentang Bidang", link: "/about/project" }, { text: "Dukung / QRIS", link: "/about/support" }] },
  ],
  sidebarId: {
    "/guide/": [{ text: "Panduan Dasar", collapsed: false, items: [{ text: "Pengenalan", link: "/guide/introduction" }] }],
    "/ecosystem/": [{ text: "Ekosistem Linux", collapsed: false, items: [{ text: "Ringkasan", link: "/ecosystem/index" }] }],
    "/automation/": [{ text: "Otomasi & Playbook", collapsed: false, items: [{ text: "Ringkasan", link: "/automation/index" }] }],
    "/tools/": [{ text: "Alat & Kamus", collapsed: false, items: [{ text: "Daftar Alat", link: "/tools/index" }, { text: "Kamus Pemula", link: "/tools/glossary" }, { text: "Komparator CLI", link: "/tools/cli-reference" },] }],
    "/about/": [{ text: "Tentang Oktaflow Sys", collapsed: false, items: [{ text: "Ringkasan", link: "/about/index" }, { text: "Tentang Bidang", link: "/about/project" }, { text: "Dukung / QRIS", link: "/about/support" }] }],
  },
  navEn: [
    { text: "Docs", activeMatch: "^/en/guide/", items: [{ text: "Guide Overview", link: "/en/guide/introduction" }] },
    { text: "Ecosystem", activeMatch: "^/en/ecosystem/", items: [{ text: "Overview", link: "/en/ecosystem/index" }] },
    { text: "Automation", activeMatch: "^/en/automation/", items: [{ text: "Overview", link: "/en/automation/index" }] },
    { text: "Tools", activeMatch: "^/en/tools/", items: [{ text: "Tools Overview", link: "/en/tools/index" }, { text: "Glossary", link: "/en/tools/glossary" }, { text: "CLI Comparator", link: "/en/tools/cli-reference" },] },
    { text: "About", activeMatch: "^/en/about/", items: [{ text: "Overview", link: "/en/about/index" }, { text: "The Project", link: "/en/about/project" }, { text: "Support / QRIS", link: "/en/about/support" }] },
  ],
  sidebarEn: {
    "/en/guide/": [{ text: "Core Guides", collapsed: false, items: [{ text: "Introduction", link: "/en/guide/introduction" }] }],
    "/en/ecosystem/": [{ text: "Linux Ecosystem", collapsed: false, items: [{ text: "Overview", link: "/en/ecosystem/index" }] }],
    "/en/automation/": [{ text: "Automation & Playbooks", collapsed: false, items: [{ text: "Overview", link: "/en/automation/index" }] }],
    "/en/tools/": [{ text: "Tools & Glossary", collapsed: false, items: [{ text: "Tools Overview", link: "/en/tools/index" }, { text: "Glossary", link: "/en/tools/glossary" }, { text: "CLI Comparator", link: "/en/tools/cli-reference" },] }],
    "/en/about/": [{ text: "About Oktaflow Sys", collapsed: false, items: [{ text: "Overview", link: "/en/about/index" }, { text: "The Project", link: "/en/about/project" }, { text: "Support / QRIS", link: "/en/about/support" }] }],
  },
});
