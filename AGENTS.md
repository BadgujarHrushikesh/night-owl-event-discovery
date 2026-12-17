# Project Instructions — Night Owl Event Discovery

These instructions apply across `night-owl-event-discovery` before writing or modifying application code.

## Tech Stack & Project Structure

- **Framework**: Next.js `16.5.2` (App Router) with React `19.3.1`
- **Language**: TypeScript (`strict: true`, path alias `@/*` mapped to `./src/*` in `tsconfig.json`)
- **Styling**: Tailwind CSS v4 (`4.3.3`) configured via `@tailwindcss/turbopack` in `next.config.ts` and `@import "tailwindcss"` / `@theme inline` in `src/app/globals.css`
- **Linting**: ESLint (`eslint-config-next/core-web-vitals` + `eslint-config-next/typescript`) in `eslint.config.mjs`
- **Key Next.js config (`next.config.ts`)**: `cacheComponents: true` and `partialPrefetching: true` are enabled.
- **Folder Architecture**:
  - `src/app/` — App Router pages (`src/app/page.tsx`, `src/app/dashboard/page.tsx`, `loading.tsx`), with dashboard-specific smart components in `src/app/dashboard/components/`, helpers in `src/app/dashboard/helpers/`, and constants in `src/app/dashboard/constants/index.ts`.
  - `src/common/` — Reusable UI primitives (`components/`), shared helpers (`helpers/`), shared constants (`constants/index.ts`), and extendable HTTP/fetch utility (`services/fetch.service.ts`).
  - `src/modules/` — Data/domain layer strictly separated from UI: `config/index.ts`, `domain/{interfaces,mappers,validators}`, and `data/{services,repositories,actions}` following `Server Action -> Repository -> Service`.
  - `tests/` — Top-level test suite organized by task folder (`tests/task-08/`, `tests/task-10/`, etc.), never nested inside `src/`.

## General Engineering Standards

1. **Read before writing**: Inspect target files and check `node_modules/next/dist/docs/` before implementing Next.js APIs, caching, routing, or metadata—Next.js 16 behaviors (especially `cacheComponents` and `partialPrefetching`) differ from older versions.
2. **Server Components by default**: Keep pages, layouts, and data-fetching components as React Server Components. Add `"use client"` only on interactive leaf components that need browser APIs, event handlers, or React state/effects.
3. **TypeScript strictness & `interface`-first models**: Keep `strict` type safety intact across every file. Avoid `any`; prefer `interface` for domain models, server DTOs, and component props (use `type` only for unions or utility types). Map server DTOs through `src/modules/domain/mappers/` so only required client fields reach UI components.
4. **No magic strings & modular UI-extensible code**:
   - Centralize labels, routes, storage keys, category keys, and config values in `constants/index.ts` or `src/modules/config/index.ts`.
   - Keep functions and components small, single-purpose, UI-extensible, and shallowly nested; use early returns.
   - Do not duplicate business logic, filtering, or formatting—extract shared helpers under `src/common/helpers/` or `src/app/dashboard/helpers/`.
   - Handle variants uniformly with data maps/tables rather than sprawling `if`/`else` chains.
   - Give non-obvious helpers, mappers, edge-case guards, and interfaces concise JSDoc or comments explaining *why*, not *what*.
5. **Styling & UI**:
   - Use Tailwind CSS v4 utility classes and CSS custom properties defined in `@theme inline` (`src/app/globals.css`).
   - Use `next/font/google` (`--font-space-grotesk`, `--font-plus-jakarta-sans`, `--font-geist-mono`) and `next/image` for fonts and images.
   - Use semantic HTML, keyboard-accessible interactive controls, and responsive layouts.
6. **Workspace hygiene & Task tracking**:
   - Do not edit or remove the Next.js-managed `<!-- BEGIN:nextjs-agent-* -->` blocks below.
   - Do not add unused dependencies or leave dead code/files behind.
   - Update `TASKS.md` status and progress log as each subtask finishes.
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
