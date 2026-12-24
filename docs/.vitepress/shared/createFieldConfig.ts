import { defineConfig, type DefaultTheme, type HeadConfig, type UserConfig } from "vitepress";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";
import { SUBDOMAINS, type SubdomainKey } from "./subdomains";

export const OKTAFLOW_VERSION = "v2.0.0";

export const SHARED_PREPAINT_SCRIPT = `(() => {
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
})();`;

export const SHARED_HEAD: HeadConfig[] = [
  ["link", { rel: "icon", type: "image/png", href: "/oktanetflow.png" }],
  ["link", { rel: "preload", as: "image", href: "/oktanetflow.png", fetchpriority: "high" }],
  ["script", {}, SHARED_PREPAINT_SCRIPT],
];

export const SHARED_SEARCH_OPTIONS: DefaultTheme.Config["search"] = {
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
};

export interface FieldLocaleInput {
  navId: DefaultTheme.NavItem[];
  sidebarId: DefaultTheme.Sidebar;
  navEn: DefaultTheme.NavItem[];
  sidebarEn: DefaultTheme.Sidebar;
  footerLabel?: string;
}

export function createFieldConfig(
  key: SubdomainKey,
  localeInput: FieldLocaleInput,
  overrides: Partial<UserConfig<DefaultTheme.Config>> = {}
) {
  const meta = SUBDOMAINS[key];
  const docsRoot = fileURLToPath(new URL("../../", import.meta.url));
  const fieldFooterSuffix = localeInput.footerLabel ?? meta.label;
  const year = new Date().getFullYear();

  return defineConfig({
    title: meta.title.id,
    cleanUrls: true,
    lastUpdated: true,
    ignoreDeadLinks: false,
    srcExclude: [
      "**/templates/**",
      "**/specs/**",
      "**/__tests__/**",
      "**/vitest.config.ts",
    ],
    head: SHARED_HEAD,

    themeConfig: {
      logo: "/oktanetflow.png",
      siteTitle: meta.label,
      search: SHARED_SEARCH_OPTIONS,
      socialLinks: [
        {
          icon: "github",
          link: "https://github.com/Dimas-oktavian17/oktanetflow",
        },
      ],
      ...overrides.themeConfig,
    },

    locales: {
      root: {
        label: "Indonesia",
        lang: "id-ID",
        description: meta.description.id,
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
          nav: localeInput.navId,
          sidebar: localeInput.sidebarId,
          footer: {
            message: `Oktaflow ${OKTAFLOW_VERSION} · ${fieldFooterSuffix}`,
            copyright: `Hak Cipta © ${year} Oktaflow`,
          },
        },
      },
      en: {
        label: "English",
        lang: "en-US",
        link: "/en/",
        description: meta.description.en,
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
          nav: localeInput.navEn,
          sidebar: localeInput.sidebarEn,
          footer: {
            message: `Oktaflow ${OKTAFLOW_VERSION} · ${fieldFooterSuffix}`,
            copyright: `Copyright © ${year} Oktaflow`,
          },
        },
      },
    },

    vite: {
      plugins: [tailwindcss()],
      resolve: {
        alias: {
          "@": docsRoot,
        },
      },
      define: {
        __CURRENT_SUBDOMAIN__: JSON.stringify(key),
      },
    },

    ...overrides,
  });
}
