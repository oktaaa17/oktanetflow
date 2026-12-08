import { defineComponent, h, nextTick, onMounted, watch } from "vue";
import type { Theme } from "vitepress";
import DefaultTheme from "vitepress/theme";
import { useData, useRoute } from "vitepress";
import { createMermaidRenderer } from "vitepress-mermaid-renderer";
import { Button } from "./components/ui/button";
import SubdomainSwitcher from "./components/SubdomainSwitcher.vue";
import WipBanner from "./components/WipBanner.vue";
import VlsmCalc from "./components/VlsmCalc.vue";
import { useAppearancePrefs } from "./features/appearance/composables/useAppearancePrefs";
import Rj45Companion from "./features/companion/components/Rj45Companion.vue";
import CursorGlow from "./features/cursor-glow/components/CursorGlow.vue";
import HeroNetworkCanvas from "./features/home-fx/components/HeroNetworkCanvas.vue";
import HomeCliTicker from "./features/home-fx/components/HomeCliTicker.vue";
import StudyMiniDock from "./features/study-studio/components/StudyMiniDock.vue";
import StudyStudioLauncher from "./features/study-studio/components/StudyStudioLauncher.vue";
import ArticleTtsBar from "./features/study-studio/tts/ArticleTtsBar.vue";
import SupportDonations from "./features/support/components/SupportDonations.vue";
import VideoCard from "./features/videos/components/VideoCard.vue";
import VideoGrid from "./features/videos/components/VideoGrid.vue";
import BeginnerPathCard from "./features/learning/components/BeginnerPathCard.vue";
import CliReferenceTool from "./features/learning/components/CliReferenceTool.vue";
import GlossaryTool from "./features/learning/components/GlossaryTool.vue";
import LabProgressBanner from "./features/learning/components/LabProgressBanner.vue";
import QuickQuiz from "./features/learning/components/QuickQuiz.vue";
import ResumeLessonBanner from "./features/learning/components/ResumeLessonBanner.vue";
import StudyNotesCard from "./features/learning/components/StudyNotesCard.vue";
import TrackProgressSummary from "./features/learning/components/TrackProgressSummary.vue";
import ZenExitPill from "./features/learning/components/ZenExitPill.vue";
import { useBeginnerSpace } from "./features/learning/composables/useBeginnerSpace";
import TourLauncher from "./features/tour/components/TourLauncher.vue";
import TourOverlay from "./features/tour/components/TourOverlay.vue";
import ImageViewerP from "@davidingplus/vitepress-image-viewer";
import "@davidingplus/vitepress-image-viewer/style.css";
import "./style.css";

const OktanetflowLayout = defineComponent({
  name: "OktanetflowLayout",
  setup() {
    const route = useRoute();
    const { isDark, page } = useData();
    const { prefs, activeThemeMeta } = useAppearancePrefs();
    const { recordVisit } = useBeginnerSpace();

    const initMermaid = () => {
      createMermaidRenderer({
        theme: isDark.value
          ? activeThemeMeta.value.mermaidThemeDark
          : activeThemeMeta.value.mermaidThemeLight,
      });
    };

    onMounted(() => {
      recordVisit(route.path, page.value.title || document.title);
      nextTick(() => initMermaid());
    });

    watch([() => isDark.value, () => prefs.value.theme], () => {
      initMermaid();
    });

    watch(
      [() => route.path, () => page.value.title],
      () => {
        if (typeof window !== "undefined") {
          recordVisit(route.path, page.value.title || document.title);
        }
      }
    );

    return () =>
      h(DefaultTheme.Layout, null, {
        "home-hero-before": () => h(HeroNetworkCanvas),
        "home-hero-info-after": () => h(HomeCliTicker),
        "home-features-after": () => h(ResumeLessonBanner),
        "nav-bar-content-before": () => h(SubdomainSwitcher, { mode: "navbar" }),
        "nav-bar-content-after": () => [
          h(StudyStudioLauncher, { mode: "navbar" }),
          h(TourLauncher, { mode: "navbar" }),
        ],
        "nav-screen-content-after": () => [
          h(StudyStudioLauncher, { mode: "mobile-menu" }),
          h(TourLauncher, { mode: "mobile-menu" }),
          h(SubdomainSwitcher, { mode: "mobile-menu" }),
        ],
        "doc-before": () => h(ArticleTtsBar),
        "doc-after": () => [h(LabProgressBanner), h(StudyNotesCard)],
        "layout-bottom": () => [
          h(CursorGlow),
          h(StudyMiniDock),
          h(ZenExitPill),
          h(Rj45Companion),
          h(TourOverlay),
        ],
      });
  },
});

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component("ButtonVue", Button);
    app.component("WipBanner", WipBanner);
    app.component("VlsmCalc", VlsmCalc);
    app.component("VideoGrid", VideoGrid);
    app.component("VideoCard", VideoCard);
    app.component("TrackProgressSummary", TrackProgressSummary);
    app.component("QuickQuiz", QuickQuiz);
    app.component("CliReferenceTool", CliReferenceTool);
    app.component("SupportDonations", SupportDonations);
    app.component("GlossaryTool", GlossaryTool);
    app.component("BeginnerPathCard", BeginnerPathCard);
    ImageViewerP(app);
  },
  Layout: OktanetflowLayout,
} satisfies Theme;
