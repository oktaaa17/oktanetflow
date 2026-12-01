import { describe, expect, it } from "vitest";
import {
  getAutoLaunchContext,
  getVlsmRouteForLocale,
  isVlsmRoute,
  resolveStepsForContext,
} from "../utils/tourPlanner";
import type { TourStepDef } from "../types";

const SAMPLE_STEPS: TourStepDef[] = [
  {
    id: "welcome",
    track: "site",
    copy: {
      id: { title: "Selamat Datang", description: "Intro" },
      en: { title: "Welcome", description: "Intro" },
    },
  },
  {
    id: "nav-menu",
    track: "site",
    selectors: [".VPNavBarMenu", ".VPNavBarHamburger"],
    copy: {
      id: { title: "Navigasi", description: "Menu" },
      en: { title: "Navigation", description: "Menu" },
    },
  },
  {
    id: "desktop-only-outline",
    track: "site",
    selectors: [".VPDocAsideOutline"],
    copy: {
      id: { title: "Daftar Isi", description: "Outline" },
      en: { title: "On this page", description: "Outline" },
    },
  },
  {
    id: "vlsm-cta",
    track: "site",
    routeScope: "non-vlsm",
    hasJumpToVlsmCta: true,
    copy: {
      id: { title: "Coba VLSM", description: "Lanjut ke VLSM" },
      en: { title: "Try VLSM", description: "Open VLSM" },
    },
  },
  {
    id: "vlsm-map",
    track: "page",
    routeScope: "vlsm",
    selectors: ["[data-tour='vlsm-address-map']"],
    copy: {
      id: { title: "Peta Ruang", description: "Bar warna" },
      en: { title: "Address Map", description: "Color bars" },
    },
  },
];

describe("tourPlanner", () => {
  it("detects Indonesian and English VLSM routes accurately", () => {
    expect(isVlsmRoute("/tools/vlsm")).toBe(true);
    expect(isVlsmRoute("/tools/vlsm.html")).toBe(true);
    expect(isVlsmRoute("/en/tools/vlsm")).toBe(true);
    expect(isVlsmRoute("/en/tools/vlsm/")).toBe(true);
    expect(isVlsmRoute("/tools/rdp-wrapper")).toBe(false);
    expect(isVlsmRoute("/")).toBe(false);
  });

  it("returns locale-aware VLSM route targets", () => {
    expect(getVlsmRouteForLocale("id")).toBe("/tools/vlsm");
    expect(getVlsmRouteForLocale("en")).toBe("/en/tools/vlsm");
  });

  it("chooses the right first-visit auto-launch context without duplicating popups", () => {
    expect(getAutoLaunchContext("/", { site: false, vlsm: false })).toBe("site");
    expect(getAutoLaunchContext("/", { site: true, vlsm: false })).toBeNull();
    expect(getAutoLaunchContext("/tools/vlsm", { site: false, vlsm: false })).toBe("vlsm");
    expect(getAutoLaunchContext("/en/tools/vlsm", { site: true, vlsm: false })).toBe("vlsm");
    expect(getAutoLaunchContext("/tools/vlsm", { site: false, vlsm: true })).toBeNull();
  });

  it("filters steps by track, route scope, and visible selector fallback", () => {
    // Simulate mobile viewport where .VPNavBarMenu and .VPDocAsideOutline are hidden,
    // while .VPNavBarHamburger is visible.
    const visible = new Set([".VPNavBarHamburger"]);
    const resolvedSiteOnHome = resolveStepsForContext(
      SAMPLE_STEPS,
      "site",
      "/",
      (sel) => visible.has(sel)
    );

    expect(resolvedSiteOnHome.map((s) => s.id)).toEqual([
      "welcome",
      "nav-menu",
      "vlsm-cta",
    ]);
    expect(resolvedSiteOnHome[1].activeSelector).toBe(".VPNavBarHamburger");

    // On VLSM page, non-vlsm CTA step is excluded and page track yields VLSM steps
    const vlsmVisible = new Set(["[data-tour='vlsm-address-map']"]);
    const resolvedVlsm = resolveStepsForContext(
      SAMPLE_STEPS,
      "page",
      "/en/tools/vlsm",
      (sel) => vlsmVisible.has(sel)
    );
    expect(resolvedVlsm.map((s) => s.id)).toEqual(["vlsm-map"]);

    const resolvedSiteOnVlsm = resolveStepsForContext(
      SAMPLE_STEPS,
      "site",
      "/tools/vlsm",
      (sel) => visible.has(sel)
    );
    expect(resolvedSiteOnVlsm.map((s) => s.id)).toEqual(["welcome", "nav-menu"]);
  });
});
