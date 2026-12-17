---
name: feature-implementation
description: >-
  Standard workflow for planning, implementing, and verifying features or code
  changes in Night Owl Event Discovery. Use before writing application code,
  adding routes/components, or modifying Next.js 16 configuration.
---

# Night Owl Feature Implementation Workflow

Follow this procedure before and during code changes in `night-owl-event-discovery`.

## 1. Inspect Context & Next.js 16 Docs

1. Review the relevant existing files under `src/`, `next.config.ts`, `tsconfig.json`, and `package.json`.
2. Because `next.config.ts` enables `cacheComponents: true` and `partialPrefetching: true`, read the relevant Next.js `16.5.2` guides in `node_modules/next/dist/docs/app/` before introducing new routes, caching, data fetching, or dynamic segments:
   - Routing & layouts: `getting-started/layouts-and-pages.md`, `api-reference/file-conventions/page.md`, `api-reference/file-conventions/layout.md`
   - Server/Client split: `getting-started/server-and-client-components.md`, `guides/server-and-client-boundary.md`
   - Caching & prefetching: `getting-started/caching.md`, `api-reference/directives/use-cache.md`, `guides/adopting-partial-prefetching.md`

## 2. Design Before Coding

- Decide which parts stay Server Components and where minimal `"use client"` boundaries belong.
- Keep data/API logic inside `src/modules/` (`config/` → `domain/` → `data/{services,repositories,actions}`) and map server DTOs to client interfaces before passing data to UI.
- Place reusable UI primitives and shared utilities in `src/common/`, and dashboard-specific smart components, helpers, and `constants/index.ts` under `src/app/dashboard/`.
- Avoid magic strings—define strings, keys, and options in `constants/index.ts` or `src/modules/config/index.ts`.
- Check `src/app/globals.css` (`@theme inline`) for existing CSS tokens and font variables (`--font-space-grotesk`, `--font-plus-jakarta-sans`, `--font-geist-mono`) before adding new styles.

## 3. Implement

- Write strictly typed TypeScript (`interface`-first models, explicit props/returns, zero `any`), small UI-extensible components, and semantic, accessible JSX.
- Add concise JSDoc and comments for non-obvious behavior, edge-case guards, and architecture boundaries.
- Wrap dynamic or uncached async boundaries appropriately so static shells and `cacheComponents` builds succeed.
- Keep edits scoped to the requested change, update `TASKS.md` when a subtask completes, and preserve existing comments/managed blocks.
- **Git safety**: Never run `git commit` or `git push` on your own. Always ask for explicit **Yes / No** confirmation from the user before every commit and every push.

## 4. Verify

Run all checks from the project root before finishing:

1. Type check:
   ```powershell
   npx tsc --noEmit
   ```
2. Lint:
   ```powershell
   npm run lint
   ```
3. Production build (verifies App Router bundling, `cacheComponents`, and `partialPrefetching`):
   ```powershell
   npm run build
   ```
