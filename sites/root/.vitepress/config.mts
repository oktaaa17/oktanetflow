import { createFieldConfig } from "../../../docs/.vitepress/shared/createFieldConfig";

export default createFieldConfig("root", {
  footerLabel: "oktaflow.web.id · Portal",
  navId: [
    { text: "Beranda", link: "/" },
    { text: "Hub Bidang", activeMatch: "^/hub/", link: "/hub/index" },
    {
      text: "Tentang",
      activeMatch: "^/about/",
      items: [
        { text: "Ringkasan", link: "/about/index" },
        { text: "Arsitektur v2", link: "/about/project" },
        { text: "Dukung / QRIS", link: "/about/support" },
      ],
    },
    { text: "Oktanetflow (net)", link: "https://net.oktaflow.web.id" },
  ],
  sidebarId: {
    "/hub/": [
      {
        text: "Portal Ekosistem",
        collapsed: false,
        items: [{ text: "Peta Hub & Roadmap", link: "/hub/index" }],
      },
    ],
    "/about/": [
      {
        text: "Tentang Oktaflow",
        collapsed: false,
        items: [
          { text: "Ringkasan", link: "/about/index" },
          { text: "Arsitektur v2", link: "/about/project" },
          { text: "Dukung / QRIS", link: "/about/support" },
        ],
      },
    ],
  },
  navEn: [
    { text: "Home", link: "/en/" },
    { text: "Field Hubs", activeMatch: "^/en/hub/", link: "/en/hub/index" },
    {
      text: "About",
      activeMatch: "^/en/about/",
      items: [
        { text: "Overview", link: "/en/about/index" },
        { text: "v2 Architecture", link: "/en/about/project" },
        { text: "Support / QRIS", link: "/en/about/support" },
      ],
    },
    { text: "Oktanetflow (net)", link: "https://net.oktaflow.web.id/en/" },
  ],
  sidebarEn: {
    "/en/hub/": [
      {
        text: "Ecosystem Portal",
        collapsed: false,
        items: [{ text: "Hub Map & Roadmap", link: "/en/hub/index" }],
      },
    ],
    "/en/about/": [
      {
        text: "About Oktaflow",
        collapsed: false,
        items: [
          { text: "Overview", link: "/en/about/index" },
          { text: "v2 Architecture", link: "/en/about/project" },
          { text: "Support / QRIS", link: "/en/about/support" },
        ],
      },
    ],
  },
});
