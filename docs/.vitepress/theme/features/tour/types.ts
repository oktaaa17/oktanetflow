export type TourTrackId = "site" | "page";

export type TourLocale = "id" | "en";

export type TourStorageKey = "site" | "vlsm";

export interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface ViewportSize {
  width: number;
  height: number;
}

export interface PopoverSize {
  width: number;
  height: number;
}

export interface PopoverLayout {
  top: number;
  left: number;
  placement: "bottom" | "top" | "center";
}

export interface TourStepCopy {
  title: string;
  description: string;
  badge?: string;
}

export interface TourStepDef {
  id: string;
  track: TourTrackId;
  /** CSS selector(s) evaluated in order; first visible match wins. Omit for centered modal step. */
  selectors?: string[];
  /** Optional predicate for route scoping (e.g. VLSM only vs non-VLSM). */
  routeScope?: "all" | "vlsm" | "non-vlsm";
  /** True when the step shows an explicit CTA button to open the VLSM tool page. */
  hasJumpToVlsmCta?: boolean;
  /** Optional action key to run before highlighting (e.g. switch inspector tab). */
  fixedHeader?: boolean;
  copy: Record<TourLocale, TourStepCopy>;
}

export interface ResolvedTourStep extends TourStepDef {
  activeSelector: string | null;
}

export interface TourSeenMap {
  site: boolean;
  vlsm: boolean;
}
