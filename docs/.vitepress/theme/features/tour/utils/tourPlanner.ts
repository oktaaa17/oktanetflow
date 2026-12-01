import type {
  ResolvedTourStep,
  TourLocale,
  TourSeenMap,
  TourStepDef,
  TourStorageKey,
  TourTrackId,
} from "../types";

export function isVlsmRoute(routePath: string): boolean {
  const normalized = routePath.replace(/\.html$/, "").replace(/\/+$/, "");
  return normalized === "/tools/vlsm" || normalized === "/en/tools/vlsm";
}

export function getVlsmRouteForLocale(locale: TourLocale): string {
  return locale === "en" ? "/en/tools/vlsm" : "/tools/vlsm";
}

export function getAutoLaunchContext(
  routePath: string,
  seenMap: TourSeenMap
): TourStorageKey | null {
  if (isVlsmRoute(routePath)) {
    return seenMap.vlsm ? null : "vlsm";
  }
  return seenMap.site ? null : "site";
}

export function resolveStepsForContext(
  steps: TourStepDef[],
  track: TourTrackId,
  routePath: string,
  isSelectorVisible: (selector: string) => boolean
): ResolvedTourStep[] {
  const onVlsm = isVlsmRoute(routePath);
  const resolved: ResolvedTourStep[] = [];

  for (const step of steps) {
    if (step.track !== track) continue;
    if (step.routeScope === "vlsm" && !onVlsm) continue;
    if (step.routeScope === "non-vlsm" && onVlsm) continue;

    if (!step.selectors || step.selectors.length === 0) {
      resolved.push({ ...step, activeSelector: null });
      continue;
    }

    const matchedSelector = step.selectors.find((sel) => isSelectorVisible(sel));
    if (!matchedSelector) continue;

    resolved.push({ ...step, activeSelector: matchedSelector });
  }

  return resolved;
}
