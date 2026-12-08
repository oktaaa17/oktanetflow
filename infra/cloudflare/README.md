# Cloudflare Dynamic Wildcard Binding (`*.oktaflow.web.id` → Single Vercel Project)

This setup binds **all subdomains dynamically** under `oktaflow.web.id` to your single **Vercel Free/Hobby** deployment (`oktanetflow.vercel.app`) without creating individual DNS records or 7 separate Vercel projects.

## 1. Cloudflare DNS (Only 2 Records Total)

In **Cloudflare Dashboard → DNS → Records** for `oktaflow.web.id`:

| Type | Name | Target | Proxy Status |
|---|---|---|---|
| `CNAME` | `@` (`oktaflow.web.id`) | `oktanetflow.vercel.app` | **Proxied** (Orange Cloud) |
| `CNAME` | `*` (`*.oktaflow.web.id`) | `oktanetflow.vercel.app` | **Proxied** (Orange Cloud) |

Set **SSL/TLS → Overview** encryption mode to **Full (strict)**. Cloudflare Universal SSL covers `oktaflow.web.id` and `*.oktaflow.web.id` automatically.

## 2. Deploy Cloudflare Worker Edge Router

1. In **Cloudflare Dashboard → Workers & Pages**, create a Worker (e.g., `oktaflow-edge-router`) using the code in `infra/cloudflare/worker.ts`.
2. Add **2 Worker Routes** on your `oktaflow.web.id` zone:
   - `oktaflow.web.id/*`
   - `*.oktaflow.web.id/*`

## 3. How Traffic Resolves

- `https://oktaflow.web.id` → `/_sites/root/` (Main Portal)
- `https://net.oktaflow.web.id` → `/_sites/net/` (Oktanetflow untouched)
- `https://sys.oktaflow.web.id` → `/_sites/sys/`
- `https://host.oktaflow.web.id` → `/_sites/host/`
- `https://data.oktaflow.web.id` → `/_sites/data/`
- `https://edit.oktaflow.web.id` → `/_sites/edit/`
- `https://fit.oktaflow.web.id` → `/_sites/fit/`
- `https://<anything-else>.oktaflow.web.id` → `/_sites/net/` (automatic fallback)
- `https://oktanetflow.vercel.app` (legacy domain) → `/_sites/net/` via `vercel.json` fallback
