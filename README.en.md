# We Are ESAP

> **向那卫星许愿**

**English** | **[中文](README.md)**

---

## About

**The ESAP Project** is a sci-fi worldbuilding project about androids and humans coexisting in a future shaped by feedscatteron particles, fluid titanium, and the search for what it means to exist.

In this world: feedscatteron particles redefined computation, fluid titanium sustains consciousness, and data towers hold the memories of everyone connected. 1547, 1548, 1549 — three consecutive numbers, each independent, yet standing side by side.

**Visit**: [weare.esaps.net](https://weare.esaps.net) · [story.esaps.net](https://story.esaps.net) · [esap.ltd](https://esap.ltd)

### What's on the Site

- **Character Profiles** — 14 members with full bios, personalities, stories, and a relationship graph
- **Timeline** — 2021–2026, from "the beginning" to "we" to "building the skeleton"
- **Tech Lore** — Feedscatteron particles, fluid titanium, data towers, energy systems, orbital infrastructure, and more (10 modules)
- **Organizations** — ESAP Core, Carbon-Based Club, PASE, BEU, Polaris Squad, and more (6 orgs)
- **Trilingual** — Simplified Chinese (default), English, Japanese

### Tech Stack

| Category | Technology |
|----------|------------|
| Framework | [Astro 7](https://astro.build/) (fully static site), [React 19](https://react.dev/) islands, [TypeScript](https://www.typescriptlang.org/) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/), [Framer Motion](https://motion.dev/) |
| i18n | Build-time translations (three locales, missing keys fail the build) |
| Data Visualization | [ReactFlow](https://reactflow.dev/) + [ELK](https://github.com/kieler/elkjs) (character relationship graphs) |
| Testing | [Vitest](https://vitest.dev/) (unit), [Playwright](https://playwright.dev/) (E2E) |
| Data | JSON-driven content, organized by locale |

### Local Development

Requires **Node.js 24.22.1 or a newer 24.x security release** and [bun](https://bun.sh/) (1.4+). Run `nvm install && nvm use` from the repository root to use `.nvmrc`. See the [deployment guide](docs/DEPLOYMENT.md) for Docker, Cloudflare, and standalone requirements.

```bash
git clone https://github.com/The-ESAP-Project/WeAreESAP.git
cd WeAreESAP
nvm install && nvm use
bun install --frozen-lockfile
cd weare-website
bun dev              # Dev server → http://localhost:3000
bun run build        # Production build
bun run test:unit    # Unit tests
bun run test:e2e     # E2E tests
```

### Project Structure

```
WeAreESAP/
├── weare-website/            # Astro static site (character archive, weare.esaps.net, served by Cloudflare Workers)
│   ├── src/pages/            # Routes (zh-CN default without prefix, en/ ja/ prefixed)
│   ├── src/components/       # Page templates (.astro) and React island components
│   ├── src/i18n/             # Build-time translations + three-locale message JSON
│   ├── src/data/             # Data (characters / timeline / tech / organizations, zh-CN / en / ja)
│   ├── src/styles/           # Global styles (Tailwind v4)
│   ├── src/hooks/            # Custom React hooks
│   ├── src/lib/              # Utilities and data loaders
│   ├── src/types/            # TypeScript type definitions
│   ├── e2e/                  # Playwright E2E tests
│   └── public/               # Static assets and _headers
├── story-website/            # Astro static site (interactive stories, story.esaps.net, served by Cloudflare Workers)
├── esap-ltd/                 # Astro static site (studio homepage esap.ltd, served by Cloudflare Workers)
├── packages/shared-ui/       # Shared React animation components
├── docs/                     # Worldbuilding documents
├── CONTRIBUTING.md           # Contribution guide
└── LICENSE                   # Apache 2.0
```

### Contributing

We welcome contributions of all kinds — character designs, code, translations, documentation.

- Submit character proposals or report issues: [Issues](https://github.com/The-ESAP-Project/WeAreESAP/issues/new/choose)
- Code and content: Fork → Branch → PR
- Full guide: [CONTRIBUTING.md](CONTRIBUTING.md)

### License

Code is licensed under **[Apache License 2.0](LICENSE)**.

Worldbuilding and character content is licensed under **[CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/)**.

---

<div align="center">

*"There were no stars in the sky, so we made one."*

**The ESAP Project** | [weare.esaps.net](https://weare.esaps.net)

© 2021–2026 AptS:1547, AptS:1548, and contributors

</div>
