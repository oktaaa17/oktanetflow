import { createFieldConfig } from "../../../docs/.vitepress/shared/createFieldConfig";

export default createFieldConfig("host", {
  navId: [
    { text: "Panduan", activeMatch: "^/guide/", items: [{ text: "Ringkasan Panduan", link: "/guide/introduction" }] },
    { text: "Platform", activeMatch: "^/platforms/", items: [{ text: "Ringkasan", link: "/platforms/index" }] },
    { text: "Insiden", activeMatch: "^/incidents/", items: [{ text: "Ringkasan", link: "/incidents/index" }] },
    { text: "Alat", activeMatch: "^/tools/", items: [{ text: "Daftar Alat", link: "/tools/index" }, { text: "Kamus Pemula", link: "/tools/glossary" }, { text: "Komparator CLI", link: "/tools/cli-reference" },] },
    { text: "Tentang", activeMatch: "^/about/", items: [{ text: "Ringkasan", link: "/about/index" }, { text: "Tentang Bidang", link: "/about/project" }, { text: "Dukung / QRIS", link: "/about/support" }] },
  ],
  sidebarId: {
    "/guide/": [{ text: "Panduan Dasar", collapsed: false, items: [{ text: "Pengenalan", link: "/guide/introduction" }] }],
    "/platforms/": [{ text: "Platform & Storage", collapsed: false, items: [{ text: "Ringkasan", link: "/platforms/index" }] }],
    "/incidents/": [{ text: "Runbook & Post-Mortem", collapsed: false, items: [{ text: "Ringkasan", link: "/incidents/index" }] }],
    "/tools/": [{ text: "Alat & Kamus", collapsed: false, items: [{ text: "Daftar Alat", link: "/tools/index" }, { text: "Kamus Pemula", link: "/tools/glossary" }, { text: "Komparator CLI", link: "/tools/cli-reference" },] }],
    "/about/": [{ text: "Tentang Oktaflow Host", collapsed: false, items: [{ text: "Ringkasan", link: "/about/index" }, { text: "Tentang Bidang", link: "/about/project" }, { text: "Dukung / QRIS", link: "/about/support" }] }],
  },
  navEn: [
    { text: "Docs", activeMatch: "^/en/guide/", items: [{ text: "Guide Overview", link: "/en/guide/introduction" }] },
    { text: "Platforms", activeMatch: "^/en/platforms/", items: [{ text: "Overview", link: "/en/platforms/index" }] },
    { text: "Incidents", activeMatch: "^/en/incidents/", items: [{ text: "Overview", link: "/en/incidents/index" }] },
    { text: "Tools", activeMatch: "^/en/tools/", items: [{ text: "Tools Overview", link: "/en/tools/index" }, { text: "Glossary", link: "/en/tools/glossary" }, { text: "CLI Comparator", link: "/en/tools/cli-reference" },] },
    { text: "About", activeMatch: "^/en/about/", items: [{ text: "Overview", link: "/en/about/index" }, { text: "The Project", link: "/en/about/project" }, { text: "Support / QRIS", link: "/en/about/support" }] },
  ],
  sidebarEn: {
    "/en/guide/": [{ text: "Core Guides", collapsed: false, items: [{ text: "Introduction", link: "/en/guide/introduction" }] }],
    "/en/platforms/": [{ text: "Platforms & Storage", collapsed: false, items: [{ text: "Overview", link: "/en/platforms/index" }] }],
    "/en/incidents/": [{ text: "Runbooks & Post-Mortems", collapsed: false, items: [{ text: "Overview", link: "/en/incidents/index" }] }],
    "/en/tools/": [{ text: "Tools & Glossary", collapsed: false, items: [{ text: "Tools Overview", link: "/en/tools/index" }, { text: "Glossary", link: "/en/tools/glossary" }, { text: "CLI Comparator", link: "/en/tools/cli-reference" },] }],
    "/en/about/": [{ text: "About Oktaflow Host", collapsed: false, items: [{ text: "Overview", link: "/en/about/index" }, { text: "The Project", link: "/en/about/project" }, { text: "Support / QRIS", link: "/en/about/support" }] }],
  },
});
