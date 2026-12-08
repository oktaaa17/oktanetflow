import { createFieldConfig } from "../../../docs/.vitepress/shared/createFieldConfig";

export default createFieldConfig("fit", {
  navId: [
    { text: "Panduan", activeMatch: "^/guide/", items: [{ text: "Ringkasan Panduan", link: "/guide/introduction" }] },
    { text: "Program", activeMatch: "^/programs/", items: [{ text: "Ringkasan", link: "/programs/index" }] },
    { text: "Alat", activeMatch: "^/tools/", items: [{ text: "Daftar Alat", link: "/tools/index" }, { text: "Kamus Pemula", link: "/tools/glossary" },] },
    { text: "Tentang", activeMatch: "^/about/", items: [{ text: "Ringkasan", link: "/about/index" }, { text: "Tentang Bidang", link: "/about/project" }, { text: "Dukung / QRIS", link: "/about/support" }] },
  ],
  sidebarId: {
    "/guide/": [{ text: "Panduan Dasar", collapsed: false, items: [{ text: "Pengenalan", link: "/guide/introduction" }] }],
    "/programs/": [{ text: "Program & Nutrisi", collapsed: false, items: [{ text: "Ringkasan", link: "/programs/index" }, { text: "Lab 01: PPL & Upper/Lower", link: "/programs/lab-01-ppl-and-upper-lower-splits" }, { text: "Lab 02: Progressive Overload", link: "/programs/lab-02-progressive-overload-log-template" }, { text: "Lab 03: Nutrition & Meal Prep", link: "/programs/lab-03-hypertrophy-nutrition-and-meal-prep" }] }],
    "/tools/": [{ text: "Alat & Kamus", collapsed: false, items: [{ text: "Daftar Alat", link: "/tools/index" }, { text: "Kamus Pemula", link: "/tools/glossary" },] }],
    "/about/": [{ text: "Tentang Oktaflow Fit", collapsed: false, items: [{ text: "Ringkasan", link: "/about/index" }, { text: "Tentang Bidang", link: "/about/project" }, { text: "Dukung / QRIS", link: "/about/support" }] }],
  },
  navEn: [
    { text: "Docs", activeMatch: "^/en/guide/", items: [{ text: "Guide Overview", link: "/en/guide/introduction" }] },
    { text: "Programs", activeMatch: "^/en/programs/", items: [{ text: "Overview", link: "/en/programs/index" }] },
    { text: "Tools", activeMatch: "^/en/tools/", items: [{ text: "Tools Overview", link: "/en/tools/index" }, { text: "Glossary", link: "/en/tools/glossary" },] },
    { text: "About", activeMatch: "^/en/about/", items: [{ text: "Overview", link: "/en/about/index" }, { text: "The Project", link: "/en/about/project" }, { text: "Support / QRIS", link: "/en/about/support" }] },
  ],
  sidebarEn: {
    "/en/guide/": [{ text: "Core Guides", collapsed: false, items: [{ text: "Introduction", link: "/en/guide/introduction" }] }],
    "/en/programs/": [{ text: "Programs & Nutrition", collapsed: false, items: [{ text: "Overview", link: "/en/programs/index" }, { text: "Lab 01: PPL & Upper/Lower", link: "/en/programs/lab-01-ppl-and-upper-lower-splits" }, { text: "Lab 02: Progressive Overload", link: "/en/programs/lab-02-progressive-overload-log-template" }, { text: "Lab 03: Nutrition & Meal Prep", link: "/en/programs/lab-03-hypertrophy-nutrition-and-meal-prep" }] }],
    "/en/tools/": [{ text: "Tools & Glossary", collapsed: false, items: [{ text: "Tools Overview", link: "/en/tools/index" }, { text: "Glossary", link: "/en/tools/glossary" },] }],
    "/en/about/": [{ text: "About Oktaflow Fit", collapsed: false, items: [{ text: "Overview", link: "/en/about/index" }, { text: "The Project", link: "/en/about/project" }, { text: "Support / QRIS", link: "/en/about/support" }] }],
  },
});
