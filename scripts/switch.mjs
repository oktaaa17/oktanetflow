import { spawn } from "node:child_process";
import readline from "node:readline";

const SITES = {
  "0": { name: "root", dir: "sites/root", port: 5170 },
  "1": { name: "net", dir: "docs", port: 5171 },
  "2": { name: "sys", dir: "sites/sys", port: 5172 },
  "3": { name: "host", dir: "sites/host", port: 5173 },
  "4": { name: "data", dir: "sites/data", port: 5174 },
  "5": { name: "edit", dir: "sites/edit", port: 5175 },
  "6": { name: "fit", dir: "sites/fit", port: 5176 },
};

const arg = process.argv[2]?.trim().toLowerCase();

function runHub(initial = "net") {
  const child = spawn("node", ["scripts/dev-hub.mjs", initial], {
    stdio: "inherit",
    shell: true,
  });
  child.on("exit", (code) => process.exit(code ?? 0));
}

function runSite(site) {
  const hostLabel =
    site.name === "root" ? "oktaflow.web.id" : `${site.name}.oktaflow.web.id`;
  console.log(
    `\nStarting ${hostLabel} (${site.dir}) at http://localhost:${site.port}\n`
  );
  console.log(
    `Tip: Run "pnpm dev:all" (or choose [a]) to switch across ALL ports 5170..5176 seamlessly.\n`
  );
  const child = spawn(
    "pnpm",
    [
      "exec",
      "vitepress",
      "dev",
      site.dir,
      "--port",
      String(site.port),
      "--host",
    ],
    { stdio: "inherit", shell: true }
  );
  child.on("exit", (code) => process.exit(code ?? 0));
}

if (arg === "all" || arg === "a") {
  runHub("net");
} else {
  const direct = Object.values(SITES).find((s) => s.name === arg);
  if (direct) {
    runSite(direct);
  } else {
    console.log("Select Oktaflow v2 subdomain to run locally:");
    console.log("  [a] all   (lazy multi-port gateway) -> http://localhost:5170..5176");
    Object.entries(SITES).forEach(([key, val]) => {
      console.log(
        `  [${key}] ${val.name.padEnd(5)} (${val.dir.padEnd(10)}) -> http://localhost:${val.port}`
      );
    });

    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    rl.question("\nEnter choice (default a = all ports): ", (answer) => {
      rl.close();
      const clean = answer.trim().toLowerCase() || "a";
      if (clean === "a" || clean === "all") {
        runHub("net");
        return;
      }
      const selected =
        SITES[clean] ||
        Object.values(SITES).find((s) => s.name === clean) ||
        SITES["1"];
      runSite(selected);
    });
  }
}
