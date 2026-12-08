import {
  DEFAULT_FALLBACK_SITE,
  isSubdomainKey,
  type SubdomainKey,
} from "./subdomains";

declare const __CURRENT_SUBDOMAIN__: SubdomainKey | undefined;

export function getCurrentSubdomain(): SubdomainKey {
  if (
    typeof __CURRENT_SUBDOMAIN__ !== "undefined" &&
    isSubdomainKey(__CURRENT_SUBDOMAIN__)
  ) {
    return __CURRENT_SUBDOMAIN__;
  }
  return DEFAULT_FALLBACK_SITE;
}

export function resolveFieldContent<T>(
  registry: Partial<Record<SubdomainKey, T>> & { net: T },
  site: SubdomainKey = getCurrentSubdomain()
): T {
  return registry[site] ?? registry[DEFAULT_FALLBACK_SITE];
}

export function getFieldStorageKey(
  baseKey: string,
  site: SubdomainKey = getCurrentSubdomain()
): string {
  if (site === DEFAULT_FALLBACK_SITE) {
    return `oktanetflow:${baseKey}`;
  }
  return `oktaflow:${site}:${baseKey}`;
}
