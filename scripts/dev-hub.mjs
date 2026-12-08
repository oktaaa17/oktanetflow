import { spawn } from "node:child_process";
import http from "node:http";
import net from "node:net";

const TARGETS = [
  { key: "root", dir: "sites/root", port: 5170, internalPort: 15170 },
  { key: "net", dir: "docs", port: 5171, internalPort: 15171 },
  { key: "sys", dir: "sites/sys", port: 5172, internalPort: 15172 },
  { key: "host", dir: "sites/host", port: 5173, internalPort: 15173 },
  { key: "data", dir: "sites/data", port: 5174, internalPort: 15174 },
  { key: "edit", dir: "sites/edit", port: 5175, internalPort: 15175 },
  { key: "fit", dir: "sites/fit", port: 5176, internalPort: 15176 },
];

const children = new Map();

function checkPortOpen(port) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host: "127.0.0.1", port });
    socket.once("connect", () => {
      socket.end();
      resolve(true);
    });
    socket.once("error", () => resolve(false));
  });
}

function ensureChildStarted(target) {
  if (children.has(target.key)) return;
  console.log(
    `[dev-hub] Spawning ${target.key} (${target.dir}) on internal port ${target.internalPort}...`
  );

  const child = spawn(
    "pnpm",
    [
      "exec",
      "vitepress",
      "dev",
      target.dir,
      "--port",
      String(target.internalPort),
      "--host",
      "127.0.0.1",
      "--strictPort",
    ],
    { stdio: "inherit", shell: true }
  );

  children.set(target.key, child);
  child.on("exit", () => {
    children.delete(target.key);
  });
}

function renderBootingHtml(target) {
  const label =
    target.key === "root" ? "oktaflow.web.id" : `${target.key}.oktaflow.web.id`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta http-equiv="refresh" content="1" />
  <title>Starting ${label}...</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #111318; color: #e5e7eb; display: grid; place-items: center; min-height: 100vh; margin: 0; }
    .box { border: 1px solid #2b303b; background: #181b22; padding: 1.5rem 2rem; border-radius: 12px; text-align: center; max-width: 420px; }
    code { color: #60a5fa; }
  </style>
</head>
<body>
  <div class="box">
    <h2 style="margin:0 0 .5rem">Starting <code>${label}</code></h2>
    <p style="margin:0;color:#9ca3af;font-size:.9rem">Booting VitePress dev server on <code>localhost:${target.port}</code>. This page refreshes automatically...</p>
  </div>
</body>
</html>`;
}

function startProxyForTarget(target) {
  const server = http.createServer(async (req, res) => {
    ensureChildStarted(target);
    const up = await checkPortOpen(target.internalPort);
    if (!up) {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(renderBootingHtml(target));
      return;
    }

    const proxyReq = http.request(
      {
        hostname: "127.0.0.1",
        port: target.internalPort,
        path: req.url || "/",
        method: req.method,
        headers: {
          ...req.headers,
          host: `127.0.0.1:${target.internalPort}`,
        },
      },
      (proxyRes) => {
        res.writeHead(proxyRes.statusCode ?? 200, proxyRes.headers);
        proxyRes.pipe(res, { end: true });
      }
    );

    proxyReq.on("error", () => {
      if (!res.headersSent) {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(renderBootingHtml(target));
      }
    });

    req.pipe(proxyReq, { end: true });
  });

  server.on("upgrade", (req, socket, head) => {
    ensureChildStarted(target);
    const upstream = net.connect(target.internalPort, "127.0.0.1", () => {
      const reqLine = `${req.method} ${req.url} HTTP/${req.httpVersion}\r\n`;
      const rawHeaders = Object.entries(req.headers)
        .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
        .join("\r\n");
      upstream.write(`${reqLine}${rawHeaders}\r\n\r\n`);
      if (head.length > 0) upstream.write(head);
      upstream.pipe(socket);
      socket.pipe(upstream);
    });
    upstream.on("error", () => socket.destroy());
    socket.on("error", () => upstream.destroy());
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.warn(
        `[dev-hub] Warning: port ${target.port} (${target.key}) is already in use by another process.`
      );
    } else {
      console.error(`[dev-hub] Error on port ${target.port}:`, err.message);
    }
  });

  server.listen(target.port, "::", () => {
    console.log(
      `  -> ${target.key.padEnd(5)} ready at http://localhost:${target.port}`
    );
  });
}

const initialArg = process.argv[2]?.trim().toLowerCase() || "net";
const initialTarget = TARGETS.find((t) => t.key === initialArg) ?? TARGETS[1];

console.log("\nOktaflow v2 Multi-Subdomain Lazy Dev Hub (ports 5170..5176):");
for (const target of TARGETS) {
  startProxyForTarget(target);
}
ensureChildStarted(initialTarget);

function shutdown() {
  for (const child of children.values()) {
    child.kill();
  }
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
