import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  BASE_DOMAIN,
  DEFAULT_FALLBACK_SITE,
  SUBDOMAINS,
  SUBDOMAIN_KEYS,
  getSiteUrl,
  resolveSiteFromHost,
} from "../../shared/subdomains";
import {
  getFieldStorageKey,
  resolveFieldContent,
} from "../../shared/contentResolver";
import { resolveWorkerSiteKey } from "../../../../infra/cloudflare/worker";

describe("subdomain registry and host resolution", () => {
  it("defines all 7 unique field keys and sequential dev ports 5170..5176", () => {
    expect(SUBDOMAIN_KEYS).toEqual([
      "root",
      "net",
      "sys",
      "host",
      "data",
      "edit",
      "fit",
    ]);

    const ports = SUBDOMAIN_KEYS.map((key) => SUBDOMAINS[key].port);
    expect(new Set(ports).size).toBe(7);
    expect(ports).toEqual([5170, 5171, 5172, 5173, 5174, 5175, 5176]);
  });

  it("formats local dev and production URLs accurately", () => {
    expect(getSiteUrl("root", true)).toBe("http://localhost:5170");
    expect(getSiteUrl("net", true)).toBe("http://localhost:5171");
    expect(getSiteUrl("fit", true)).toBe("http://localhost:5176");

    expect(getSiteUrl("root", false, "oktaflow.web.id")).toBe(
      "https://oktaflow.web.id"
    );
    expect(getSiteUrl("net", false, "oktaflow.web.id")).toBe(
      "https://net.oktaflow.web.id"
    );
    expect(getSiteUrl("sys", false, "oktaflow.web.id")).toBe(
      "https://sys.oktaflow.web.id"
    );
    expect(BASE_DOMAIN).toBeTruthy();
  });

  it("routes root, field subdomains, unknown subdomains, and legacy domains with net fallback", () => {
    expect(resolveSiteFromHost("oktaflow.web.id", "oktaflow.web.id")).toBe("root");
    expect(resolveSiteFromHost("www.oktaflow.web.id", "oktaflow.web.id")).toBe(
      "root"
    );
    expect(resolveSiteFromHost("net.oktaflow.web.id", "oktaflow.web.id")).toBe(
      "net"
    );
    expect(resolveSiteFromHost("sys.oktaflow.web.id", "oktaflow.web.id")).toBe(
      "sys"
    );
    expect(resolveSiteFromHost("host.oktaflow.web.id", "oktaflow.web.id")).toBe(
      "host"
    );
    expect(resolveSiteFromHost("data.oktaflow.web.id", "oktaflow.web.id")).toBe(
      "data"
    );
    expect(resolveSiteFromHost("edit.oktaflow.web.id", "oktaflow.web.id")).toBe(
      "edit"
    );
    expect(resolveSiteFromHost("fit.oktaflow.web.id", "oktaflow.web.id")).toBe(
      "fit"
    );

    // Unknown subdomains & legacy domain fall back to net
    expect(resolveSiteFromHost("random.oktaflow.web.id", "oktaflow.web.id")).toBe(
      DEFAULT_FALLBACK_SITE
    );
    expect(resolveSiteFromHost("oktanetflow.vercel.app", "oktaflow.web.id")).toBe(
      "net"
    );
    expect(resolveSiteFromHost("localhost:5171", "oktaflow.web.id")).toBe("net");
  });

  it("resolves isolated field content with net fallback and preserves net storage keys", () => {
    const sample = {
      net: ["rj45"],
      sys: ["tux"],
    };

    expect(resolveFieldContent(sample, "sys")).toEqual(["tux"]);
    expect(resolveFieldContent(sample, "fit")).toEqual(["rj45"]);

    expect(getFieldStorageKey("notes:v1", "net")).toBe("oktanetflow:notes:v1");
    expect(getFieldStorageKey("notes:v1", "sys")).toBe("oktaflow:sys:notes:v1");
    expect(getFieldStorageKey("progress:v1", "fit")).toBe(
      "oktaflow:fit:progress:v1"
    );
  });

  it("maps Cloudflare Worker hostnames dynamically with net fallback", () => {
    expect(resolveWorkerSiteKey("oktaflow.web.id")).toBe("root");
    expect(resolveWorkerSiteKey("www.oktaflow.web.id")).toBe("root");
    expect(resolveWorkerSiteKey("net.oktaflow.web.id")).toBe("net");
    expect(resolveWorkerSiteKey("sys.oktaflow.web.id")).toBe("sys");
    expect(resolveWorkerSiteKey("host.oktaflow.web.id")).toBe("host");
    expect(resolveWorkerSiteKey("data.oktaflow.web.id")).toBe("data");
    expect(resolveWorkerSiteKey("edit.oktaflow.web.id")).toBe("edit");
    expect(resolveWorkerSiteKey("fit.oktaflow.web.id")).toBe("fit");
    expect(resolveWorkerSiteKey("unknown.oktaflow.web.id")).toBe("net");
    expect(resolveWorkerSiteKey("oktanetflow.vercel.app")).toBe("net");
  });

  it("includes explicit Tailwind v4 @source globs for shared .vue/.ts and sites/**/*.md", () => {
    const cssPath = path.resolve(import.meta.dirname, "../style.css");
    const css = fs.readFileSync(cssPath, "utf8");
    expect(css).toContain('@source "./**/*.vue";');
    expect(css).toContain('@source "./**/*.ts";');
    expect(css).toContain('@source "../../../sites/**/*.md";');
  });
});
