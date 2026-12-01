import { h, nextTick, watch } from "vue";
import type { Theme } from "vitepress";
import DefaultTheme from "vitepress/theme";
import { useData } from "vitepress";
import { createMermaidRenderer } from "vitepress-mermaid-renderer";
import { Button } from "./components/ui/button";
import VlsmCalc from "./components/VlsmCalc.vue";
import TourLauncher from "./features/tour/components/TourLauncher.vue";
import TourOverlay from "./features/tour/components/TourOverlay.vue";
import ImageViewerP from "@davidingplus/vitepress-image-viewer";
import "@davidingplus/vitepress-image-viewer/style.css";
import "./style.css";

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component("ButtonVue", Button);
    app.component("VlsmCalc", VlsmCalc);
    ImageViewerP(app);
  },
  Layout: () => {
    const { isDark } = useData();

    const initMermaid = () => {
      createMermaidRenderer({
        theme: isDark.value ? "dark" : "forest",
      });
    };

    nextTick(() => initMermaid());

    watch(
      () => isDark.value,
      () => {
        initMermaid();
      }
    );

    return h(DefaultTheme.Layout, null, {
      "nav-bar-content-after": () => h(TourLauncher, { mode: "navbar" }),
      "nav-screen-content-after": () => h(TourLauncher, { mode: "mobile-menu" }),
      "layout-bottom": () => h(TourOverlay),
    });
  },
} satisfies Theme;
