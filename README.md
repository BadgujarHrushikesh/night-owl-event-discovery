# Night Owl — Mumbai After-Hours Event Discovery

A responsive, dark-first Event Discovery Dashboard for curated late-evening events across **Mumbai** (`music`, `comedy`, `food`, `film`, `art`), built with **Next.js 16 (App Router)**, **React 19**, **TypeScript (strict)**, **Tailwind CSS v4**, and **Framer Motion** using **100% local JSON data** (`public/data/events.json`).

---

## Features

- **Dark-First & Accessible Light Theme**: Midnight navy (`#12102e`), elevated indigo (`#1d1b45`), electric purple (`#8b7cf6`), lavender (`#c9c1ff`), and warm amber (`#ffbe3d`), initialized synchronously in `<head>` to prevent FOUC and synced across tabs.
- **Streaming Skeleton UX (`2.2s` Simulated Latency)**: Header and Mumbai night-skyline Hero render immediately in the Next.js 16 Partial Prerender static shell, while the event grid displays an 8-card shimmer skeleton (`<Suspense>`) before streaming all 16 events (works even with JavaScript disabled).
- **Multi-Criteria `AND` Filtering & Chronological Sort**: Search across titles/venues/tags, filter by category pill, local calendar date (`Any`, `Today`, `This weekend`, `This month`), INR max-price slider, or `Free events only` toggle (which disables the price slider).
- **Saved Events Drawer & Cross-Tab Sync**: Resilient `localStorage` store handling blocked storage, `QuotaExceededError`, corrupt JSON, and unknown IDs, paired with an accessible modal drawer (focus trap, `Escape` close, body scroll lock, focus return).
- **Animations with Reduced-Motion Support**: Page-load entrance, staggered cards, `layoutId` category indicator, `AnimatePresence` filter reordering, pointer-only (`(pointer: fine)`) 3D card tilt, spring heart pop, scroll-triggered skyline parallax, and custom SVG illustrations (owl logo, Mumbai skyline, sleepy-owl empty state).

---

## Tech Stack

- **Framework**: Next.js `16.5.2` (App Router, `cacheComponents: true`, `partialPrefetching: true`)
- **UI & Motion**: React `19.3.1`, Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`), Framer Motion `15.0.3`
- **Language & Testing**: TypeScript `^5` (`strict: true`), Vitest `5.1.2`, ESLint `^10` (`eslint-config-next`)
- **Fonts**: `Space Grotesk` (display), `Plus Jakarta Sans` (body), `Geist Mono` (mono) via `next/font/google`

---

## Getting Started

### Prerequisites
- Node.js `20+` (verified on `v24.19.0`) and `npm`

### Local Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (or `/dashboard`).

### Available Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle (static shells + Partial Prerender) |
| `npm run start` | Serve production build locally |
| `npm run lint` | Run ESLint (`core-web-vitals` + `typescript`) |
| `npx tsc --noEmit` | Run strict TypeScript type-check |
| `npm test` | Run all Vitest unit tests (`tests/`) |

---

## Architecture & Project Decisions

### 1. Layered Separation (`UI` vs `Modules` vs `Common`)

```text
├── public/
│   ├── data/events.json                 # 16 Mumbai events (relative daysFromToday)
│   └── images/events/                   # 12 local JPGs + 4 bespoke SVGs + fallback SVG
├── src/
│   ├── common/
│   │   ├── components/                  # Reusable primitives: Button, Dropdown, Header, Footer, OwlLogo, ThemeToggle
│   │   ├── constants/index.ts           # Shared app routes, storage keys, INR config, a11y labels
│   │   ├── helpers/                     # cn, AbortSignal wait, INR/date/time formatters, safe localStorage
│   │   └── services/fetch.service.ts    # Extendable FetchService with timeout + 2200ms simulated delay
│   ├── modules/
│   │   ├── config/index.ts              # Data paths, simulated delay config, domain enums
│   │   ├── domain/
│   │   │   ├── interfaces/              # interface-first client models & future-proof server DTOs
│   │   │   ├── mappers/                 # Strips backend-only fields before reaching UI
│   │   │   └── validators/              # Runtime JSON schema validator & pure filter/date/sort rules
│   │   └── data/
│   │       ├── helpers/                 # Static-scoped JSON reader helper
│   │       ├── services/                # Data transport layer
│   │       ├── repositories/            # Coordinates transport + validation + DTO mapping
│   │       └── actions/                 # "use server" entry point (getEventsAction)
│   └── app/
│       ├── layout.tsx & globals.css     # Google fonts, zero-flash theme script, @theme inline tokens
│       ├── page.tsx                     # Renders the dashboard at `/`
│       └── dashboard/
│           ├── page.tsx & loading.tsx   # Partial Prerender shell + <Suspense> streaming boundary
│           ├── constants/index.ts       # Dashboard UI copy & lookup tables (no magic strings)
│           ├── helpers/                 # Presentation styles, filter state, useSavedEvents, useClientLocalDate, useIsFinePointer
│           └── components/              # HeroSection, FilterBar, EventGrid, EventCard, SavedEventsDrawer, EmptyState, Skeleton
└── tests/                               # Top-level tests grouped by task (task-08, task-10, task-12)
```

### 2. Key Technical Decisions

- **Relative Scheduling (`daysFromToday`) + Zero Hydration Mismatch**: Events store integer `daysFromToday` offsets instead of hardcoded calendar dates so filters (`Today`, `This weekend`, `This month`) work on any review day. `useClientLocalDate` uses `useSyncExternalStore` to match the server timestamp during SSR/hydration and then switch to the browser's local calendar day without cascading renders.
- **Next.js 16 `cacheComponents` + `connection()`**: `DashboardEventsLoader` calls `await connection()` inside `<Suspense fallback={<EventGridSkeleton />}>`, allowing `next build` to prerender the static Header/Hero/Skeleton shell while streaming all 16 events on each request after the 2.2s `FetchService` delay.
- **Resilient `useSavedEvents` Store**: Built around `useSyncExternalStore` with an injectable storage adapter (`src/app/dashboard/helpers/saved-events.helper.ts`). If `localStorage` is blocked or throws `QuotaExceededError`, bookmarks keep working in memory and surface a polite status notice inside the drawer. Unknown IDs are cleaned automatically on hydration, and `window` `storage` events keep multiple tabs synchronized.
- **Turbopack Windows/Node 24 Note**: [next.config.ts](file:///f:/Project/night-owl-event-discovery/next.config.ts) sets `experimental.turbopackPluginRuntimeStrategy: "forceWorkerThreads"` to avoid Windows loopback `EACCES` errors when `@tailwindcss/turbopack` evaluates `globals.css`.

---

## Documentation & Deliverables

- **ER Diagram**: [docs/ER_DIAGRAM.md](docs/ER_DIAGRAM.md)
- **Data Contract & Migration Guide**: [docs/DATA_DOCUMENTATION.md](docs/DATA_DOCUMENTATION.md)
- **Postman Collection**: [docs/night-owl.postman_collection.json](docs/night-owl.postman_collection.json) (`GET {{baseUrl}}/data/events.json`)
- **Task Tracker**: [TASKS.md](TASKS.md)

---

## Deploying to Vercel

1. Push your repository to GitHub (`git push -u origin main`).
2. Import the repository in **Vercel** (`Add New → Project`).
3. Keep default Next.js build settings (`npm run build`, output `.next`). No environment variables or external databases are required because all event data is served statically from `public/data/events.json`.
4. After deployment, update the `baseUrl` variable in [docs/night-owl.postman_collection.json](docs/night-owl.postman_collection.json) to your `https://<app>.vercel.app` domain to test `GET /data/events.json` against production.

---

## AI Usage Disclosure

AI assistance (Antigravity) was used during development to scaffold the layered TypeScript architecture, write Vitest unit tests, generate 12 local event artwork images (`evt-01.jpg`–`evt-12.jpg`), craft bespoke inline/asset SVGs (`evt-13.svg`–`evt-16.svg`, owl logos, Mumbai skyline), and draft project documentation. All generated code and assets were verified through TypeScript strict checks, ESLint, Vitest, and Next.js production builds.
