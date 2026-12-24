import { defineAsyncComponent, defineComponent, h, nextTick, onMounted, watch } from "vue";
import type { Theme } from "vitepress";
import DefaultTheme from "vitepress/theme";
import { useData, useRoute } from "vitepress";
import { Button } from "./components/ui/button";
import SubdomainSwitcher from "./components/SubdomainSwitcher.vue";
import WipBanner from "./components/WipBanner.vue";
import { useAppearancePrefs } from "./features/appearance/composables/useAppearancePrefs";
import HomeCliTicker from "./features/home-fx/components/HomeCliTicker.vue";
import StudyStudioLauncher from "./features/study-studio/components/StudyStudioLauncher.vue";
import ResumeLessonBanner from "./features/learning/components/ResumeLessonBanner.vue";
import ZenExitPill from "./features/learning/components/ZenExitPill.vue";
import { useBeginnerSpace } from "./features/learning/composables/useBeginnerSpace";
import TourLauncher from "./features/tour/components/TourLauncher.vue";
import ImageViewerP from "@davidingplus/vitepress-image-viewer";
import "@davidingplus/vitepress-image-viewer/style.css";
import "./style.css";

const VlsmCalc = defineAsyncComponent(() => import("./components/VlsmCalc.vue"));
const Rj45Companion = defineAsyncComponent(() => import("./features/companion/components/Rj45Companion.vue"));
const CursorGlow = defineAsyncComponent(() => import("./features/cursor-glow/components/CursorGlow.vue"));
const HeroNetworkCanvas = defineAsyncComponent(() => import("./features/home-fx/components/HeroNetworkCanvas.vue"));
const StudyMiniDock = defineAsyncComponent(() => import("./features/study-studio/components/StudyMiniDock.vue"));
const ArticleTtsBar = defineAsyncComponent(() => import("./features/study-studio/tts/ArticleTtsBar.vue"));
const SupportDonations = defineAsyncComponent(() => import("./features/support/components/SupportDonations.vue"));
const VideoCard = defineAsyncComponent(() => import("./features/videos/components/VideoCard.vue"));
const VideoGrid = defineAsyncComponent(() => import("./features/videos/components/VideoGrid.vue"));
const BeginnerPathCard = defineAsyncComponent(() => import("./features/learning/components/BeginnerPathCard.vue"));
const CliReferenceTool = defineAsyncComponent(() => import("./features/learning/components/CliReferenceTool.vue"));
const GlossaryTool = defineAsyncComponent(() => import("./features/learning/components/GlossaryTool.vue"));
const LabProgressBanner = defineAsyncComponent(() => import("./features/learning/components/LabProgressBanner.vue"));
const QuickQuiz = defineAsyncComponent(() => import("./features/learning/components/QuickQuiz.vue"));
const StudyNotesCard = defineAsyncComponent(() => import("./features/learning/components/StudyNotesCard.vue"));
const TrackProgressSummary = defineAsyncComponent(() => import("./features/learning/components/TrackProgressSummary.vue"));
const TourOverlay = defineAsyncComponent(() => import("./features/tour/components/TourOverlay.vue"));

const OktanetflowLayout = defineComponent({
  name: "OktanetflowLayout",
  setup() {
    const route = useRoute();
    const { isDark, page } = useData();
    const { prefs, activeThemeMeta } = useAppearancePrefs();
    const { recordVisit } = useBeginnerSpace();

    const initMermaid = async () => {
      if (typeof document === "undefined") return;
      if (!document.querySelector(".mermaid, pre > code.language-mermaid")) return;
      const { createMermaidRenderer } = await import("vitepress-mermaid-renderer");
      createMermaidRenderer({
        theme: isDark.value
          ? activeThemeMeta.value.mermaidThemeDark
          : activeThemeMeta.value.mermaidThemeLight,
      });
    };

    onMounted(() => {
      recordVisit(route.path, page.value.title || document.title);
      nextTick(() => void initMermaid());
    });

    watch([() => isDark.value, () => prefs.value.theme], () => {
      void initMermaid();
    });

    watch(
      [() => route.path, () => page.value.title],
      () => {
        if (typeof window !== "undefined") {
          recordVisit(route.path, page.value.title || document.title);
          nextTick(() => void initMermaid());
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
