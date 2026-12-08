import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const DOCS_ROOT = path.resolve(import.meta.dirname, "../../..");
const REPO_ROOT = path.resolve(DOCS_ROOT, "..");
const SITES_ROOT = path.join(REPO_ROOT, "sites");
const PUBLIC_ROOT = path.join(DOCS_ROOT, "public");
const EN_ROOT = path.join(DOCS_ROOT, "en");
const FIELD_SITE_KEYS = ["root", "sys", "host", "data", "edit", "fit"] as const;

const EXCLUDED_DIRS = new Set([
  ".vitepress",
  "en",
  "public",
  "templates",
  "specs",
]);

function collectMarkdownFiles(dir: string, skipExcluded = false): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (skipExcluded && EXCLUDED_DIRS.has(entry.name)) continue;
      results.push(...collectMarkdownFiles(path.join(dir, entry.name), false));
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      results.push(path.join(dir, entry.name));
    }
  }
  return results;
}

describe("i18n documentation parity and hygiene", () => {
  const rootFiles = collectMarkdownFiles(DOCS_ROOT, true).map((f) =>
    path.relative(DOCS_ROOT, f).replace(/\\/g, "/")
  );
  const enFiles = collectMarkdownFiles(EN_ROOT, false).map((f) =>
    path.relative(EN_ROOT, f).replace(/\\/g, "/")
  );

  it("maintains exact 1:1 file parity between root (Indonesian) and /en/ (English)", () => {
    expect(rootFiles.length).toBeGreaterThanOrEqual(68);
    expect(enFiles.slice().sort()).toEqual(rootFiles.slice().sort());
  });

  it("uses valid outline: deep frontmatter without deep: outline typos", () => {
    const allFiles = [
      ...rootFiles.map((f) => path.join(DOCS_ROOT, f)),
      ...enFiles.map((f) => path.join(EN_ROOT, f)),
    ];
    for (const file of allFiles) {
      const content = fs.readFileSync(file, "utf8");
      expect(content, `${file} contains deep: outline typo`).not.toMatch(
        /^deep:\s*outline/m
      );
    }
  });

  it("contains zero malformed <Badge tags or stale bootable-usb canonical boilerplate", () => {
    const allFiles = [
      ...rootFiles.map((f) => path.join(DOCS_ROOT, f)),
      ...enFiles.map((f) => path.join(EN_ROOT, f)),
    ];
    for (const file of allFiles) {
      const content = fs.readFileSync(file, "utf8");
      const badgeMatches = content.match(/<Badge\b[^>]*>/g) ?? [];
      for (const tag of badgeMatches) {
        expect(tag, `${file} has malformed Badge tag: ${tag}`).toMatch(
          /\/>$/
        );
      }
      expect(content, `${file} contains stale bootable-usb canonical`).not.toContain(
        "bootable-usb-os-installer"
      );
    }
  });

  it("prefixes internal doc links inside docs/en/ with /en/ while allowing shared /public assets", () => {
    const markdownLinkRe = /\]\((\/(?:guide|ecosystem|infra|tools|about)\/[^)\s]+)\)/g;
    for (const rel of enFiles) {
      const fullPath = path.join(EN_ROOT, rel);
      const content = fs.readFileSync(fullPath, "utf8");
      let match: RegExpExecArray | null;
      while ((match = markdownLinkRe.exec(content)) !== null) {
        const target = match[1];
        const publicAssetPath = path.join(PUBLIC_ROOT, target.replace(/^\//, ""));
        expect(
          fs.existsSync(publicAssetPath),
          `${rel} has unprefixed internal link ${target} (not an asset in docs/public)`
        ).toBe(true);
      }
    }
  });

  it("resolves every local public asset image and ButtonVue download href to docs/public/", () => {
    const assetRe =
      /(?:!\[[^\]]*\]\(|href=")(\/(?:tools|ecosystem|infra)\/[^"\s)]+\.(?:png|pkt|zip|sh|unl))(?:"|\))/g;
    const allFiles = [
      ...rootFiles.map((f) => path.join(DOCS_ROOT, f)),
      ...enFiles.map((f) => path.join(EN_ROOT, f)),
    ];
    for (const file of allFiles) {
      const content = fs.readFileSync(file, "utf8");
      let match: RegExpExecArray | null;
      while ((match = assetRe.exec(content)) !== null) {
        const assetUrl = match[1];
        const diskPath = path.join(PUBLIC_ROOT, assetUrl.replace(/^\//, ""));
        expect(
          fs.existsSync(diskPath),
          `${file} references missing public asset ${assetUrl}`
        ).toBe(true);
      }
    }
  });

  it("maintains 1:1 ID/EN parity, valid frontmatter, and /en/ link prefixes across all sites/*", () => {
    const markdownLinkRe =
      /\]\((\/(?:guide|hub|ecosystem|automation|platforms|pipelines|motion-lab|programs|tools|about)\/[^)\s]+)\)/g;

    for (const siteKey of FIELD_SITE_KEYS) {
      const siteDir = path.join(SITES_ROOT, siteKey);
      const siteEnDir = path.join(siteDir, "en");
      expect(fs.existsSync(siteDir), `Missing sites/${siteKey}`).toBe(true);
      expect(fs.existsSync(siteEnDir), `Missing sites/${siteKey}/en`).toBe(true);

      const idPages = collectMarkdownFiles(siteDir, true).map((f) =>
        path.relative(siteDir, f).replace(/\\/g, "/")
      );
      const enPages = collectMarkdownFiles(siteEnDir, false).map((f) =>
        path.relative(siteEnDir, f).replace(/\\/g, "/")
      );

      expect(idPages.length).toBeGreaterThanOrEqual(4);
      expect(enPages.slice().sort()).toEqual(idPages.slice().sort());

      for (const rel of idPages) {
        const content = fs.readFileSync(path.join(siteDir, rel), "utf8");
        const badgeMatches = content.match(/<Badge\b[^>]*>/g) ?? [];
        for (const tag of badgeMatches) {
          expect(tag, `sites/${siteKey}/${rel} malformed Badge`).toMatch(/\/>$/);
        }
      }

      for (const rel of enPages) {
        const content = fs.readFileSync(path.join(siteEnDir, rel), "utf8");
        let match: RegExpExecArray | null;
        while ((match = markdownLinkRe.exec(content)) !== null) {
          throw new Error(
            `sites/${siteKey}/en/${rel} has unprefixed internal link ${match[1]}`
          );
        }
      }
    }
  });
});
