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
- Define domain types and shared utilities under `src/` (using `@/*` imports) to prevent duplicated logic across pages or components.
- Check `src/app/globals.css` (`@theme inline`) for existing CSS tokens and font variables (`--font-geist-sans`, `--font-geist-mono`) before adding new styles.

## 3. Implement

- Write strictly typed TypeScript (no `any`), small focused functions, and semantic, accessible JSX.
- Wrap dynamic or uncached async boundaries appropriately so static shells and `cacheComponents` builds succeed.
- Keep edits scoped to the requested change and preserve existing comments/managed blocks.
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
