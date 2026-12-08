---
outline: deep
---

# Lab 02: Cloudflare Wildcard DNS & Worker Router <Badge type="tip" text="soon" />

<WipBanner field="host" topic="Cloudflare Wildcard DNS & Worker Router" />

## 1. DNS Records (`@` + `*`)

| Type | Name | Target | Proxy |
|---|---|---|---|
| `CNAME` | `@` | `<>` | Proxied |
| `CNAME` | `*` | `<>` | Proxied |

## 2. Worker Route Binding

```toml
routes = [
  { pattern = "<>/*", zone_name = "<>" },
  { pattern = "*.<>/*", zone_name = "<>" }
]
```

## 3. Verification

- **Check 1:** `dig +short *.<>`
- **Check 2:** `curl -I https://<>.<>`
