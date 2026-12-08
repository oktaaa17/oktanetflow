import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const REPO_ROOT = path.resolve(import.meta.dirname, "..");
const SITES_OUT = path.join(REPO_ROOT, "dist", "_sites");

const TARGETS = [
  { key: "root", port: 5170 },
  { key: "net", port: 5171 },
  { key: "sys", port: 5172 },
  { key: "host", port: 5173 },
  { key: "data", port: 5174 },
  { key: "edit", port: 5175 },
  { key: "fit", port: 5176 },
];

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".sh": "text/plain; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".zip": "application/zip",
  ".pkt": "application/octet-stream",
  ".unl": "application/octet-stream",
};

if (!fs.existsSync(SITES_OUT)) {
  console.error(
    `Missing ${SITES_OUT}. Run "pnpm build:vercel" first before running "pnpm preview:all".`
  );
  process.exit(1);
}

function resolveStaticFile(siteRoot, urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0]).replace(/^\/+/, "");
  const candidates = [];
  if (!clean) {
    candidates.push(path.join(siteRoot, "index.html"));
  } else {
    candidates.push(path.join(siteRoot, clean));
    candidates.push(path.join(siteRoot, `${clean}.html`));
    candidates.push(path.join(siteRoot, clean, "index.html"));
  }

  for (const candidate of candidates) {
    const resolved = path.resolve(candidate);
    if (!resolved.startsWith(siteRoot)) continue;
    if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
      return resolved;
    }
  }
  return null;
}

console.log("\nOktaflow v2 Multi-Subdomain Preview Hub (static dist/_sites):");

for (const target of TARGETS) {
  const siteRoot = path.resolve(SITES_OUT, target.key);
  const server = http.createServer((req, res) => {
    const file = resolveStaticFile(siteRoot, req.url || "/");
    if (file) {
      const ext = path.extname(file).toLowerCase();
      res.writeHead(200, {
        "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      });
      fs.createReadStream(file).pipe(res);
      return;
    }

    const notFound = path.join(siteRoot, "404.html");
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    if (fs.existsSync(notFound)) {
      fs.createReadStream(notFound).pipe(res);
    } else {
      res.end("Not Found");
    }
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.warn(
        `  ! port ${target.port} (${target.key}) already in use by another process`
      );
    } else {
      console.error(`  ! error on port ${target.port}:`, err.message);
    }
  });

  server.listen(target.port, "::", () => {
    console.log(
      `  -> ${target.key.padEnd(5)} preview at http://localhost:${target.port}`
    );
  });
}
