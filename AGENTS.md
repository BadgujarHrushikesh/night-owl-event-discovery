# Project Instructions — Night Owl Event Discovery

These instructions apply across `night-owl-event-discovery` before writing or modifying application code.

## Tech Stack & Project Structure

- **Framework**: Next.js `16.5.2` (App Router) with React `19.3.1`
- **Language**: TypeScript (`strict: true`, path alias `@/*` mapped to `./src/*` in `tsconfig.json`)
- **Styling**: Tailwind CSS v4 (`4.3.3`) configured via `@tailwindcss/turbopack` in `next.config.ts` and `@import "tailwindcss"` / `@theme inline` in `src/app/globals.css`
- **Linting**: ESLint (`eslint-config-next/core-web-vitals` + `eslint-config-next/typescript`) in `eslint.config.mjs`
- **Key Next.js config (`next.config.ts`)**: `cacheComponents: true` and `partialPrefetching: true` are enabled.
- **Source root**: `src/app/` (keep reusable components, lib/data helpers, and types organized under `src/`).

## General Engineering Standards

1. **Read before writing**: Inspect target files and check `node_modules/next/dist/docs/` before implementing Next.js APIs, caching, routing, or metadata—Next.js 16 behaviors (especially `cacheComponents` and `partialPrefetching`) differ from older versions.
2. **Server Components by default**: Keep pages, layouts, and data-fetching components as React Server Components. Add `"use client"` only on interactive leaf components that need browser APIs, event handlers, or React state/effects.
3. **TypeScript strictness**: Keep `strict` type safety intact. Avoid `any`; use Next.js typed route helpers (such as `LayoutProps<"/">` as used in `src/app/layout.tsx`) and explicit domain interfaces/types.
4. **Clean, modular code**:
   - Keep functions and components small, single-purpose, and shallowly nested; use early returns.
   - Do not duplicate business logic, filtering, or formatting—extract shared helpers under `src/`.
   - Handle variants uniformly with data maps/tables rather than sprawling `if`/`else` chains.
   - Give non-obvious helpers/types concise docstrings or comments explaining *why*, not *what*.
5. **Styling & UI**:
   - Use Tailwind CSS v4 utility classes and CSS custom properties defined in `@theme inline` (`src/app/globals.css`).
   - Use `next/font/google` (`--font-geist-sans`, `--font-geist-mono`) and `next/image` for fonts and images.
   - Use semantic HTML, keyboard-accessible interactive controls, and responsive layouts.
6. **Workspace hygiene**:
   - Do not edit or remove the Next.js-managed `<!-- BEGIN:nextjs-agent-* -->` blocks below.
   - Do not add unused dependencies or leave dead code/files behind.
   - **Git commit & push approval**: Never run `git commit` or `git push` unless the user explicitly asks or answers **Yes** to a direct confirmation prompt for that specific commit or push.

## Verification

Before concluding any code change, run:

- `npx tsc --noEmit` — confirm TypeScript compiles with zero errors
- `npm run lint` — confirm ESLint passes cleanly
- `npm run build` — confirm production build succeeds (especially important with `cacheComponents` and `partialPrefetching` enabled)

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
