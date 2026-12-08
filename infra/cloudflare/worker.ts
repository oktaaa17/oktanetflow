/**
 * Cloudflare Worker — Dynamic Wildcard Router for *.oktaflow.web.id
 *
 * Routes:
 *   oktaflow.web.id/*
 *   *.oktaflow.web.id/*
 *
 * Maps any incoming subdomain dynamically onto the single Vercel deployment
 * (`dist/_sites/<field>/`) without needing per-subdomain DNS records or
 * multiple Vercel projects. Unknown subdomains & legacy fallback route to `net`.
 */

const BASE_DOMAIN = "oktaflow.web.id";
const VERCEL_ORIGIN = "https://oktanetflow.vercel.app";
const KNOWN_SUBDOMAINS = new Set(["net", "sys", "host", "data", "edit", "fit"]);

export function resolveWorkerSiteKey(hostname: string): string {
  const clean = hostname.trim().toLowerCase().split(":")[0];
  if (clean === BASE_DOMAIN || clean === `www.${BASE_DOMAIN}`) {
    return "root";
  }
  const suffix = `.${BASE_DOMAIN}`;
  if (clean.endsWith(suffix)) {
    const sub = clean.slice(0, -suffix.length);
    if (KNOWN_SUBDOMAINS.has(sub)) {
      return sub;
    }
  }
  return "net";
}

export default {
  async fetch(request: Request): Promise<Response> {
    const incomingUrl = new URL(request.url);
    const siteKey = resolveWorkerSiteKey(incomingUrl.hostname);

    const upstreamUrl = new URL(VERCEL_ORIGIN);
    const cleanPath = incomingUrl.pathname === "/" ? "/" : incomingUrl.pathname;
    upstreamUrl.pathname = `/_sites/${siteKey}${cleanPath}`;
    upstreamUrl.search = incomingUrl.search;

    const headers = new Headers(request.headers);
    headers.set("x-oktaflow-site", siteKey);
    headers.set("x-forwarded-host", incomingUrl.hostname);

    const proxiedRequest = new Request(upstreamUrl.toString(), {
      method: request.method,
      headers,
      body:
        request.method === "GET" || request.method === "HEAD"
          ? undefined
          : request.body,
      redirect: "manual",
    });

    const response = await fetch(proxiedRequest);
    const outHeaders = new Headers(response.headers);
    outHeaders.set("x-oktaflow-resolved-site", siteKey);

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: outHeaders,
    });
  },
};
