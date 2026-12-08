import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const REPO_ROOT = path.resolve(import.meta.dirname, "..");
const OUTPUT_ROOT = path.join(REPO_ROOT, "dist");
const SITES_OUT = path.join(OUTPUT_ROOT, "_sites");

const TARGETS = [
  { key: "net", sourceDir: "docs" },
  { key: "root", sourceDir: "sites/root" },
  { key: "sys", sourceDir: "sites/sys" },
  { key: "host", sourceDir: "sites/host" },
  { key: "data", sourceDir: "sites/data" },
  { key: "edit", sourceDir: "sites/edit" },
  { key: "fit", sourceDir: "sites/fit" },
];

fs.rmSync(OUTPUT_ROOT, { recursive: true, force: true });
fs.mkdirSync(SITES_OUT, { recursive: true });

for (const target of TARGETS) {
  console.log(`\n==> Building [${target.key}] from ${target.sourceDir}...`);
  execSync(`pnpm exec vitepress build ${target.sourceDir}`, {
    cwd: REPO_ROOT,
    stdio: "inherit",
  });

  const builtDist = path.join(REPO_ROOT, target.sourceDir, ".vitepress", "dist");
  const destDir = path.join(SITES_OUT, target.key);
  fs.cpSync(builtDist, destDir, { recursive: true });
}

console.log(`\nUnified Vercel output ready at ${SITES_OUT}`);
