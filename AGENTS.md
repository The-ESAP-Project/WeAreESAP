# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

WeAreESAP (向那卫星许愿) is a monorepo containing three websites for a sci-fi worldbuilding project about androids and humans:

- **`weare-website/`** — Character archive, timeline, tech docs, and relationship graphs (https://weare.esaps.net)
- **`story-website/`** — Astro static site for the interactive story platform (https://story.esaps.net), served by Cloudflare Workers
- **`esap-ltd/`** — Astro static site for the studio homepage (https://esap.ltd), served by Cloudflare Workers

The sites share a workspace (`bun`, lockfile `bun.lock`) but are independent projects with separate dependencies.

## weare-website

All commands run from `weare-website/`. Uses **bun** as package manager (`bun.lock` at the repo root). Note: the `dev` script internally calls `bun run prebuild`.

```bash
bun dev                   # Prebuild + start dev server (http://localhost:3000)
bun run build             # Production build (runs prebuild + postbuild sitemap)
bun run lint              # Biome check
bun run lint:fix          # Biome check --fix
bun run format            # Biome format --write
bun run test:unit         # Vitest (watch mode)
bun run test:unit:run     # Vitest (CI mode, single run)
bun run test:unit:coverage # Vitest with coverage report
bun run test:e2e          # Build + Playwright E2E tests
bun run test:e2e:ui       # Build + Playwright with UI
bun run test:e2e:debug    # Build + Playwright debug mode
bun run analyze           # Bundle analysis
bun run blur:generate     # Regenerate blur placeholders for images
bun run sitemap:generate  # Regenerate sitemap
```

Run a single unit test: `bunx vitest run lib/__tests__/path/to/test.ts`

### Tech Stack

- Next.js 16, React 19, TypeScript, Tailwind CSS 4
- next-intl v4 for i18n (zh-CN default, en, ja)
- ReactFlow + ELK for character relationship graphs
- Fuse.js for client-side search
- Framer Motion for animations
- Biome for linting/formatting
- Vitest (unit) + Playwright (E2E, Chromium + Firefox + Mobile Chrome)

### Architecture

**Locale routing**: All pages under `app/[locale]/`. URL structure: `/` (zh-CN), `/en/`, `/ja/`.

**Data loading**: JSON files in `data/` loaded via `lib/data-loader.ts`. Missing locales fall back to zh-CN. Character data uses a shared + locale split: `data/characters/{locale}/` for localized bios, `data/characters/relations/` for relationship definitions.

**Character relations**: `lib/relationship-parser.ts` parses relation JSON; `lib/graph-layout.ts` runs the ELK auto-layout algorithm.

**Prebuild steps**: `scripts/generate-blur-placeholders.mjs` generates base64 blur placeholders for images; `scripts/generate-build-info.mjs` writes build metadata. Both run before `next dev` and `next build`.

**Build output**: `standalone` mode for Docker deployment. Post-build generates sitemap via next-sitemap.

**Unit tests**: `lib/__tests__/` directory.

**SVG icons**: Use `components/ui/Icon.tsx` instead of inline SVGs or direct icon imports.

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
