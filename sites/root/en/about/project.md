---
outline: deep
---

# Oktaflow v2.0.0 Architecture

The migration from **`v1.0.0-beta`** to **`v2.0.0`** introduces a **Single Codebase, Multi-Subdomain** platform:

- **Shared Platform Chrome:** One VitePress 2 + Tailwind CSS v4 + Reka UI theme (`SubdomainSwitcher`, `Study Studio`, 5 gradient themes, `Tour`, `Zen Mode`, and `Support QRIS`).
- **Content-Based Isolation:** Each field isolates companion sprites, Lo-Fi playlists, glossary terms, quick quizzes, CLI matrices, and starter roadmaps.
- **Intact Oktanetflow Fallback:** All original `docs/` content remains intact at `net.oktaflow.web.id` and `oktanetflow.vercel.app`.
- **Dynamic Wildcard Binding:** Cloudflare wildcard DNS (`*`) + Cloudflare Worker routes `*.oktaflow.web.id` dynamically to one single Vercel deployment.
