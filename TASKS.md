# Implementation Task Tracker — Night Owl Event Discovery

Tracks the 12 subtasks for building **Night Owl Event Discovery** before and during implementation.
Status legend: `[ ]` Pending · `[~]` In Progress · `[x]` Done

> **Workflow rule**: Complete one subtask (or agreed batch), verify with `npx tsc --noEmit`, `npm run lint`, and `npm run build` (plus tests when present), update this file, and wait for user approval (`next`)—never `git commit` or `git push` without explicit **Yes / No** confirmation.

---

## Architecture Reference

- **UI & Routes**: `src/app/page.tsx` + `src/app/dashboard/` (`page.tsx`, `loading.tsx`, `components/`, `helpers/`, `constants/index.ts`)
- **Reusable UI & Shared Utilities**: `src/common/` (`components/`, `helpers/`, `constants/index.ts`, `services/fetch.service.ts`)
- **API / Data Layer**: `src/modules/` (`config/index.ts`, `domain/{interfaces,mappers,validators}`, `data/{services,repositories,actions}`)
- **Static Data & Assets**: `public/data/events.json` + `public/images/events/` (100% local JSON, Vercel/Netlify standalone)

---

## Subtasks (1–12)

| # | Subtask | Scope & Deliverables | Verification | Status |
| :---: | :--- | :--- | :--- | :---: |
| **01** | **Setup, Fonts & Theme Tokens** | Install `framer-motion` & `vitest`; configure `Space Grotesk`, `Plus Jakarta Sans`, `Geist Mono` in `src/app/layout.tsx`; add dark-first (`#12102e`, `#1d1b45`, `#8b7cf6`, `#c9c1ff`, `#ffbe3d`) + accessible light theme tokens in `src/app/globals.css` with zero-flash theme init; align `AGENTS.md` & `SKILL.md` with confirmed architecture. | `npx tsc --noEmit`, `npm run lint`, `npm run build` | `[x]` |
| **02** | **Constants, Helpers & Common Fetch Service** | Create `src/common/constants/index.ts`, `src/modules/config/index.ts`, `src/app/dashboard/constants/index.ts` (zero magic strings); add shared helpers in `src/common/helpers/`; build extendable `src/common/services/fetch.service.ts` with configurable ~2.2s simulated API delay. | `npx tsc --noEmit`, `npm run lint`, `npm run build` | `[x]` |
| **03** | **Domain Interfaces, DTOs, Mappers & Validator** | Define `interface`-first client models & future-proof server response DTOs in `src/modules/domain/interfaces/`; create DTO-to-client mappers in `src/modules/domain/mappers/`; implement runtime JSON validator and pure filter/date/sort domain rules in `src/modules/domain/validators/`. | `npx tsc --noEmit`, `npm run lint`, `npm run build` | `[x]` |
| **04** | **Mumbai Dataset & 16+ Local Images** | Create `public/data/events.json` with 16+ Mumbai events (`daysFromToday`, `today`, `weekend`, `this month`, `next month`, `free` (`0`), and a very long title); generate 16 original `16:10` local event images in `public/images/events/`. | Schema validation check + `npm run build` | `[x]` |
| **05** | **Data Pipeline (`Action → Repo → Service`) & Skeleton Loader** | Implement `src/modules/data/services/`, `repositories/`, and `actions/` reading `public/data/events.json` through the delayed `fetch.service.ts` / JSON helper; add `src/app/dashboard/loading.tsx` and `<Suspense>` skeleton grid so header/hero load immediately while cards stream after ~2.2s (works with JS disabled). | `npx tsc --noEmit`, `npm run lint`, `npm run build` | `[x]` |
| **06** | **Common UI Primitives, Header & Hero** | Build reusable primitives in `src/common/components/` (`Button`, `Dropdown`, `Header`, `Footer`, animated SVG owl logo) and `HeroSection` (animated Mumbai night skyline + CTA) in `src/app/dashboard/components/` with skip link, landmarks, single `<h1>`, search input, theme toggle, and Saved trigger. | `npx tsc --noEmit`, `npm run lint`, `npm run build` | `[x]` |
| **07** | **Event Cards & Responsive Grid** | Build `EventCard` & `EventGrid` (`1` col mobile, `2` tablet, `3–4` desktop) with `16:10` `next/image` + broken-image fallback, INR (`₹` / `Free`), Mumbai neighborhood/venue, tags, long-title resilience, and `44×44px` `aria-pressed` Save button. | `npx tsc --noEmit`, `npm run lint`, `npm run build` | `[ ]` |
| **08** | **Filters, Sorting, Empty State & Unit Tests** | Build `FilterBar` + dashboard helpers: search, category, date (`any`, `today`, `this weekend`, `this month`), max price, free-only toggle (disables price), AND logic, date sort, result count + `aria-live="polite"`, clear button, custom sleepy-owl SVG `EmptyState`, and `vitest` fixed-clock tests (weekend & month-end boundaries). | `npx vitest run`, `npx tsc --noEmit`, `npm run lint`, `npm run build` | `[ ]` |
| **09** | **`useSavedEvents` Hook & Saved Drawer** | Implement resilient `useSavedEvents` (handles blocked/full/invalid `localStorage`, unknown IDs, cross-tab `storage` sync) and accessible `SavedEventsDrawer` (full width mobile, `420px` above `640px`, focus trap, `Escape`, scroll lock, focus return, remove & empty message). | `npx vitest run`, `npx tsc --noEmit`, `npm run lint`, `npm run build` | `[ ]` |
| **10** | **Framer Motion Animations & Reduced Motion** | Add page-load entrance, staggered cards, hover micro-interactions, heart pop, drawer transition, animated filter/reorder, theme transition, scroll-triggered parallax, and `(pointer: fine)` 3D card tilt—all respecting `prefers-reduced-motion`. | `npx tsc --noEmit`, `npm run lint`, `npm run build` | `[ ]` |
| **11** | **Responsive, Accessibility & Edge-Case QA** | Verify `vitest`, `tsc`, `lint`, `build`; inspect widths `320`, `375`, `768`, `1024`, `1280`, `1920`, keyboard-only flow, 200% zoom, rapid clicks, JS-disabled SSR, and both dark & light themes. | All checks & manual/browser QA logged | `[ ]` |
| **12** | **Docs, ER Diagram, Postman & Walkthrough Script** | Update `README.md` (setup, code/architecture walkthrough, AI use, Vercel deploy steps), add Mermaid ER diagram, static JSON data docs, Postman collection (`GET /data/events.json`), 3–5 min video script, and final assignment checklist table. | Final build + link/file verification | `[ ]` |

---

## Progress Log

- **Subtask 01 (`[x]`)**: Installed `framer-motion` (`^15.0.3`), `vitest` (`^5.1.2`), and `@types/node` (`^24.19.5`); configured `Space Grotesk`, `Plus Jakarta Sans`, and `Geist Mono` + zero-flash `data-theme` inline script in `src/app/layout.tsx`; defined dark-first + accessible light CSS tokens in `src/app/globals.css`; aligned `AGENTS.md` and `.agents/skills/feature-implementation/SKILL.md`; set `experimental.turbopackPluginRuntimeStrategy: "forceWorkerThreads"` in `next.config.ts` so Turbopack PostCSS/Tailwind builds cleanly on Windows/Node 24. Verified `tsc`, `lint`, and `build`.
- **Subtask 02 (`[x]`)**: Created `src/common/constants/index.ts`, `src/modules/config/index.ts`, and `src/app/dashboard/constants/index.ts` (zero magic strings); added `cn`, `wait`, `formatPriceInr`, `formatEventDate`, `formatTime12h`, and resilient `localStorage` wrappers in `src/common/helpers/`; implemented extendable `FetchService` with AbortSignal timeout + configurable `2200ms` simulated delay in `src/common/services/fetch.service.ts`. Verified `tsc`, `lint`, and `build`.
- **Subtask 03 (`[x]`)**: Defined `interface`-first client models (`EventClientModel`, `EventFilterState`, `EventsCollectionResult`) and future-compatible server DTOs (`EventServerDto`, `EventsServerEnvelopeDto`) in `src/modules/domain/interfaces/`; built DTO-to-client mappers in `src/modules/domain/mappers/`; implemented `validateEventsPayload` and timezone-safe `filterAndSortEvents` / date rules in `src/modules/domain/validators/`. Verified `tsc`, `lint`, and `build`.
- **Subtask 04 (`[x]`)**: Authored 16 Mumbai after-hours events in `public/data/events.json` (covering `daysFromToday` `0`–`38` for today/weekend/this-month/next-month, 4 free `₹0` events, and a 115-char long-title event `evt-09`); added 12 generated local artwork images (`evt-01.jpg`–`evt-12.jpg`), 4 bespoke `16:10` vector illustrations (`evt-13.svg`–`evt-16.svg`), and `fallback-night-owl.svg` under `public/images/events/`. Verified schema/assets + `tsc`, `lint`, and `build`.
- **Subtask 05 (`[x]`)**: Implemented `readLocalEventsJsonPayload`, `eventsService`, `eventsRepository`, and `"use server"` `getEventsAction` under `src/modules/data/`; added `EventGridSkeleton`, `DashboardEventsLoader` (using `await connection()` inside `<Suspense>`), `src/app/dashboard/loading.tsx`, `src/app/dashboard/page.tsx`, and `src/app/page.tsx`. Verified `tsc`, `lint`, and `build` with `cacheComponents` & `partialPrefetching`.
- **Subtask 06 (`[x]`)**: Built reusable primitives in `src/common/components/` (`Button`, `Dropdown`, `OwlLogo`, `ThemeToggle`, `Header`, `Footer`) with skip-link, landmarks, cross-tab theme sync, and reduced-motion SVG logo; built `DashboardUIContext`, `DashboardChrome`, and `HeroSection` (single `<h1>`, animated Mumbai night skyline + Sea Link SVG, explore/saved CTAs). Verified `tsc`, `lint`, and `build`.
