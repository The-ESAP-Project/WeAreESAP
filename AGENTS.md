# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

WeAreESAP (向那卫星许愿) is a monorepo containing three websites for a sci-fi worldbuilding project about androids and humans:

- **`weare-website/`** — Astro static site: character archive, timeline, tech docs (https://weare.esaps.net, served by Cloudflare Workers)
- **`story-website/`** — Astro static site for the interactive story platform (https://story.esaps.net), served by Cloudflare Workers
- **`esap-ltd/`** — Astro static site for the studio homepage (https://esap.ltd), served by Cloudflare Workers

The sites share a workspace (`bun`, lockfile `bun.lock`) but are independent projects with separate dependencies.

## weare-website

Astro static site (no server runtime). Build output goes to `dist/`, served by Cloudflare Workers static assets (config in `wrangler.jsonc`, headers in `public/_headers`). The deploy pipeline is arranged separately — do not wire it into CI.

All commands run from `weare-website/`. Uses **bun** as package manager (`bun.lock` at the repo root).

```bash
bun dev                   # Prebuild + astro dev (http://localhost:3000)
bun run build             # Prebuild + Astro static build → dist/
bun run preview           # astro preview (serves dist/ on 4321; used by E2E)
bun run lint              # Biome check
bun run lint:fix          # Biome check --fix
bun run format            # Biome format --write
bun run test:unit         # Vitest (watch mode)
bun run test:unit:run     # Vitest (CI mode, single run)
bun run test:unit:coverage # Vitest with coverage report
bun run test:e2e          # Build + Playwright E2E tests
bun run blur:generate     # Regenerate blur placeholders for images
```

Run a single unit test: `bunx vitest run src/lib/__tests__/path/to/test.ts`

### Tech Stack

- Astro 7 (static output), React 19 islands, TypeScript, Tailwind CSS 4
- Build-time i18n via `src/i18n/index.ts` (zh-CN default, en, ja; missing keys fail the build)
- ReactFlow + ELK for character relationship graphs
- Fuse.js for client-side search
- Framer Motion for animations
- Biome for linting/formatting
- Vitest (unit) + Playwright (E2E, Chromium + Firefox + Mobile Chrome)

### Architecture

**Routing**: `src/pages/` holds zh-CN pages (default, no prefix); `src/pages/en/` and `src/pages/ja/` hold prefixed locale routes; detail routes (`characters/[id]`, `tech/[id]`, `organizations/[id]`) enumerate ids from `src/data/<segment>/zh-CN` via `getStaticPaths`. Page shells are thin `.astro` files wrapping shared templates in `src/components/pages/`.

**Page islands**: Each page mounts one client island (`src/components/pages/*Island.tsx`) wrapped in `I18nProvider` with the full message tree; Astro prerenders the island to static HTML at build time. Global chrome (Navigation + SearchCommand, theme, pangu) lives in `SiteChrome` island; Footer and JSON-LD are statically rendered.

**i18n**: Message JSON in `src/i18n/messages/{locale}/`. Build pages use `createTranslator` (fail-fast on missing keys); islands use `useT` from `src/i18n/client.tsx` with the same call shapes (t/t.raw/t.rich). Locale URLs: `localePath` in `src/i18n/index.ts` (default locale unprefixed).

**Data loading**: JSON files in `src/data/` loaded via `src/lib/data-loader.ts`. Missing locales fall back to zh-CN. Character data uses a shared + locale split: `src/data/characters/{locale}/` for localized bios, `src/data/characters/relations/` for relationship definitions.

**Character relations**: `src/lib/relationship-parser.ts` parses relation JSON; `src/lib/graph-layout.ts` runs the ELK auto-layout algorithm.

**Prebuild steps**: `scripts/generate-blur-placeholders.mjs` writes base64 blur placeholders to `src/data/blur-placeholders.json`; `scripts/generate-build-info.mjs` writes `src/data/build-info.json`. Both run before `astro dev` and `astro build`.

**Build output**: static `dist/` + `@astrojs/sitemap` (hreflang alternates + changefreq/priority parity with the old next-sitemap config). 404 page is a static `404.html`; Workers `not_found_handling: "404-page"` serves it. Language switch stores `NEXT_LOCALE` cookie which the 404 page reads to swap copy.

**Unit tests**: `src/lib/__tests__/` directory.

**SVG icons**: Use `src/components/ui/Icon.tsx` instead of inline SVGs or direct icon imports.

## story-website

Astro static site (no server runtime). Build output goes to `dist/`, deployed to Cloudflare Workers (config in `wrangler.jsonc`, headers in `public/_headers`, legacy feed redirects in `public/_redirects`).

All commands run from `story-website/`. Uses **bun** as package manager.

```bash
bun dev              # Prebuild + start dev server (http://localhost:3001)
bun run build        # Prebuild + Astro static build → dist/
bun run lint         # Biome check
bun run lint:fix     # Biome check --fix
bun run format       # Biome format --write
bun run test:unit    # Vitest (watch mode)
bun run test:unit:run # Vitest (CI mode, single run)
bun run deploy       # wrangler deploy (requires Cloudflare credentials)
```

### Tech Stack

- Astro 7 (static output) + React 19 islands, TypeScript, Tailwind CSS 4
- next-themes, Framer Motion, Fuse.js (search), pangu
- Biome for linting/formatting
- Vitest for unit tests (no E2E tests)

### Architecture

**Routing**: `src/pages/` holds zh-CN pages (default, no prefix); `src/pages/en/` and `src/pages/ja/` hold localized routes. Page shells are thin `.astro` files wrapping templates in `src/components/pages/`; dynamic routes enumerate stories/chapters/scenes via `getStaticPaths` from the story registry (chapter routes include perspective variants).

**Story data**: JSON files in `data/stories/` (shared meta + per-locale content with zh-CN/en fallback). Loaded at build time via `src/lib/story-loader.ts` and `src/lib/data-loader.ts`.

**i18n**: Message JSON in `src/i18n/messages/{locale}/`; build-time `createTranslator` fails the build on missing keys. React islands receive a serialized namespace subset as props through `I18nProvider` (`src/i18n/client.tsx` exposes `useTranslations`/`Link`/`useLocale` with the same call shapes as the previous next-intl setup).

**Interactive features**: `src/lib/branch-resolver.ts` handles branching narrative logic; `src/lib/unlock-engine.ts` manages chapter unlock conditions. The chapter reader (`ChapterReader` island, `client:load`) and exploration scenes (`ExplorationClient`) keep their React implementations; reading progress persists in localStorage via `src/lib/reading-state.ts`.

**Feeds**: RSS/Atom endpoints in `src/pages/**/rss.xml.ts` / `atom.xml.ts` (one pair per locale) prerender at build time; `src/pages/sitemap.xml.ts` emits the hreflang sitemap.

**SVG icons**: Use `src/components/ui/Icon.tsx` instead of inline SVGs or direct icon imports.

## esap-ltd

Astro static site (no server runtime). Build output goes to `dist/`, deployed by `.github/workflows/deploy.yml` to Cloudflare Workers (config in `wrangler.jsonc`, headers in `public/_headers`).

All commands run from `esap-ltd/`.

```bash
bun dev              # Prebuild + start dev server (http://localhost:3002)
bun run build        # Prebuild + Astro static build → dist/
bun run lint         # Biome check
bun run format       # Biome format --write
bun run deploy       # wrangler deploy (requires Cloudflare credentials)
```

### Architecture

**Routing**: `src/pages/` holds zh-CN pages (default, no prefix); `src/pages/en/` holds English pages under `/en/`. Page shells are thin `.astro` files wrapping shared templates in `src/components/pages/`.

**i18n**: Message JSON in `src/i18n/messages/{locale}/`; translations resolve at build time via `src/i18n/index.ts` (`createTranslator` — missing keys fail the build). The Navigation/Footer islands receive labels as props; there is no client-side i18n runtime.

**Islands**: Interactive React components (animation, theme toggle, typewriter) hydrate via `client:visible` / `client:load`; all static content renders as plain HTML. Theme flash is prevented by an inline script in `src/layouts/BaseLayout.astro` (same storage key as `next-themes`).
