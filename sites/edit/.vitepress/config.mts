import { createFieldConfig } from "../../../docs/.vitepress/shared/createFieldConfig";

export default createFieldConfig("edit", {
  navId: [
    { text: "Panduan", activeMatch: "^/guide/", items: [{ text: "Ringkasan Panduan", link: "/guide/introduction" }] },
    { text: "Motion Lab", activeMatch: "^/motion-lab/", items: [{ text: "Ringkasan", link: "/motion-lab/index" }] },
    { text: "Alat", activeMatch: "^/tools/", items: [{ text: "Daftar Alat", link: "/tools/index" }, { text: "Kamus Pemula", link: "/tools/glossary" },] },
    { text: "Tentang", activeMatch: "^/about/", items: [{ text: "Ringkasan", link: "/about/index" }, { text: "Tentang Bidang", link: "/about/project" }, { text: "Dukung / QRIS", link: "/about/support" }] },
  ],
  sidebarId: {
    "/guide/": [{ text: "Panduan Dasar", collapsed: false, items: [{ text: "Pengenalan", link: "/guide/introduction" }] }],
    "/motion-lab/": [{ text: "Motion & Pacing Lab", collapsed: false, items: [{ text: "Ringkasan", link: "/motion-lab/index" }] }],
    "/tools/": [{ text: "Alat & Kamus", collapsed: false, items: [{ text: "Daftar Alat", link: "/tools/index" }, { text: "Kamus Pemula", link: "/tools/glossary" },] }],
    "/about/": [{ text: "Tentang Oktaflow Edit", collapsed: false, items: [{ text: "Ringkasan", link: "/about/index" }, { text: "Tentang Bidang", link: "/about/project" }, { text: "Dukung / QRIS", link: "/about/support" }] }],
  },
  navEn: [
    { text: "Docs", activeMatch: "^/en/guide/", items: [{ text: "Guide Overview", link: "/en/guide/introduction" }] },
    { text: "Motion Lab", activeMatch: "^/en/motion-lab/", items: [{ text: "Overview", link: "/en/motion-lab/index" }] },
    { text: "Tools", activeMatch: "^/en/tools/", items: [{ text: "Tools Overview", link: "/en/tools/index" }, { text: "Glossary", link: "/en/tools/glossary" },] },
    { text: "About", activeMatch: "^/en/about/", items: [{ text: "Overview", link: "/en/about/index" }, { text: "The Project", link: "/en/about/project" }, { text: "Support / QRIS", link: "/en/about/support" }] },
  ],
  sidebarEn: {
    "/en/guide/": [{ text: "Core Guides", collapsed: false, items: [{ text: "Introduction", link: "/en/guide/introduction" }] }],
    "/en/motion-lab/": [{ text: "Motion & Pacing Lab", collapsed: false, items: [{ text: "Overview", link: "/en/motion-lab/index" }] }],
    "/en/tools/": [{ text: "Tools & Glossary", collapsed: false, items: [{ text: "Tools Overview", link: "/en/tools/index" }, { text: "Glossary", link: "/en/tools/glossary" },] }],
    "/en/about/": [{ text: "About Oktaflow Edit", collapsed: false, items: [{ text: "Overview", link: "/en/about/index" }, { text: "The Project", link: "/en/about/project" }, { text: "Support / QRIS", link: "/en/about/support" }] }],
  },
});
