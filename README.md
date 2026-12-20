# Night Owl - Mumbai After-Hours Event Discovery

A responsive, dark-first Event Discovery Dashboard for curated late-evening events across **Mumbai** (`music`, `comedy`, `food`, `film`, `art`), built with **Next.js 16 (App Router)**, **React 19**, **TypeScript (`strict: true`)**, **Tailwind CSS v4**, and **Framer Motion** using **100% local JSON data** (`public/data/events.json`).

- **Live Demo**: [https://night-owl-event-discovery.vercel.app/](https://night-owl-event-discovery.vercel.app/)
- **Events JSON Endpoint**: [https://night-owl-event-discovery.vercel.app/data/events.json](https://night-owl-event-discovery.vercel.app/data/events.json)

---

## Features

- **Dark-First & Accessible Light Theme**: Midnight navy (`#12102e`), elevated indigo (`#1d1b45`), electric purple (`#8b7cf6`), lavender (`#c9c1ff`), and warm amber (`#ffbe3d`), initialized synchronously in `<head>` to prevent FOUC and synchronized across browser tabs.
- **Streaming Skeleton UX (`2.2s` Simulated Latency)**: The sticky header and Mumbai night-skyline hero render immediately inside Next.js 16's Partial Prerender static shell while an 8-card shimmer skeleton (`<Suspense>`) streams in all 16 events—working cleanly even with JavaScript disabled.
- **Multi-Criteria `AND` Filtering & Chronological Sort**: Search across titles, venues, descriptions, and tags; filter by category pill, relative local calendar date (`Any`, `Today`, `This weekend`, `This month`), INR max-price slider, or `Free events only` toggle (which disables the price slider).
- **Saved Events Drawer & Cross-Tab Sync**: Resilient `localStorage` store handling blocked storage, `QuotaExceededError`, corrupt JSON, and unknown IDs, paired with an accessible modal slide-out drawer (focus trap, `Escape` close, body scroll lock, focus restoration).
- **Motion & Custom Illustrations**: Page-load entrance, staggered cards, `layoutId` active category indicator, `AnimatePresence` filter reordering, pointer-only (`(pointer: fine)`) 3D card tilt, spring heart pop, scroll-triggered skyline parallax, and custom SVGs (animated owl logo, Mumbai skyline, sleepy-owl empty state), all respecting `prefers-reduced-motion`.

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

## Architecture & Project Structure

```text
├── public/
│   ├── data/events.json                 # 16 Mumbai events (relative daysFromToday)
│   └── images/events/                   # 12 local JPGs + 4 bespoke SVGs + fallback SVG
├── src/
│   ├── common/
│   │   ├── components/                  # Reusable UI: Button, Dropdown, Header, Footer, OwlLogo, ThemeToggle
│   │   ├── constants/index.ts           # Shared app routes, storage keys, INR config, a11y labels
│   │   ├── helpers/                     # cn, AbortSignal wait, INR/date/time formatters, safe localStorage
│   │   ├── providers/AppUIProvider.tsx  # Global UI context + MotionConfig reducedMotion="user" (logic only)
│   │   └── services/fetchService.ts     # Extendable FetchService with timeout + 2200ms simulated delay
│   ├── modules/
│   │   ├── config/
│   │   │   ├── index.ts                 # Data paths, simulated delay config, status error map, domain enums
│   │   │   ├── helpers/jsonReaderHelper.ts # Static-scoped local JSON reader
│   │   │   └── validators/              # eventValidator.ts & eventFilterRules.ts
│   │   ├── domain/
│   │   │   ├── interfaces/IEventData.ts     # Client models & usecase return contracts
│   │   │   ├── mappers/eventMapper.ts       # Request & response mappers (server DTO -> client model)
│   │   │   └── usecases/                    # getEventsInformationUsecase ("use server" client-server fence)
│   │   └── data/
│   │       ├── interfaces/IServerEventData.ts # Raw server DTOs & GetEventsServiceResponse
│   │       ├── mappers/mapServiceErrorByStatusCode.ts # Status-code service error mapper
│   │       ├── services/                    # getEventsService (headers, endpoint, local JSON)
│   │       └── repositories/                # EventRepository (maps usecase keys to services)
│   └── app/
│       ├── layout.tsx, globals.css & icon.svg # Google fonts, zero-flash theme script, @theme inline tokens, app icon
│       ├── page.tsx                     # Renders the dashboard at `/`
│       └── dashboard/
│           ├── page.tsx & loading.tsx   # Partial Prerender shell + <Suspense> streaming boundary
│           ├── constants/index.ts       # Dashboard copy & lookup tables (no magic strings)
│           ├── helpers/                 # Presentation styles, filter state, useEventCard, useEventFilters, useSavedEvents, useClientLocalDate, useIsFinePointer
│           └── components/              # DashboardEventsLoader, DashboardInteractiveView, DashboardShell, HeroSection, FilterBar, EventGrid, EventCard, SavedEventsDrawer, EmptyState, EventGridSkeleton
├── docs/                                # ER diagram, static data contract, Postman collection
└── tests/                               # Unit and integration test suites (Vitest)
```

---

## Coding Explanations & Design Decisions

### 1. Strict Data Layer (`Usecase → EventRepository → getEventsService`)
- **`FetchService` (`src/common/services/fetchService.ts`)**: Extendable HTTP/JSON utility supporting query serialization, `AbortSignal`-aware timeouts, structured `FetchServiceError` handling, and a configurable `delayMs` (`2200ms` in `src/modules/config/index.ts`) so static JSON reads demonstrate realistic loading skeleton UX.
- **`readLocalEventsJsonPayload` (`src/modules/config/helpers/jsonReaderHelper.ts`)**: Uses static `path.join(process.cwd(), "public", "data", "events.json")` on the server (so Next.js Turbopack traces only `events.json`, not the entire project) and `fetchService.get("/data/events.json")` in browser contexts.
- **`getEventsService` (`src/modules/data/services/getEventsService.ts`)**: Configures `endpoint` and `headers`, loads `public/data/events.json`, returns a typed `GetEventsServiceResponse` (`src/modules/data/interfaces/IServerEventData.ts`), and delegates failures to `mapServiceErrorByStatusCode` (`src/modules/data/mappers/mapServiceErrorByStatusCode.ts`).
- **`EventRepository` (`src/modules/data/repositories/eventRepository.ts`)**: Pure mapping object (`{ getEventsInformation: getEventsService }`) linking usecases to server-side services.
- **`getEventsInformationUsecase` (`src/modules/domain/usecases/getEventsInformationUsecase.ts`)**: `"use server"` client–server fence running `mapGetEventsRequest` → `EventRepository.getEventsInformation` → `mapGetEventsResponse` (validating raw server DTOs and mapping them into client models `src/modules/domain/interfaces/IEventData.ts`, stripping internal backend metadata) and returning `EventsCollectionResult` (`{ events, fetchedAtIso }`).

### 2. Zero-Flash Theme & Next.js 16 Partial Prerender Streaming
- **Zero-Flash Theme (`src/app/layout.tsx`, `src/common/components/ThemeToggle.tsx`, `src/app/globals.css`)**: A tiny synchronous `<script>` in `<head>` reads `localStorage` (`night-owl-theme`) and sets `data-theme` (`dark` default, or `light`) before first paint. `ThemeToggle` renders both sun and moon SVGs controlled by `[html[data-theme='...']_&]` CSS rules, avoiding hydration mismatches and synchronizing across tabs via `window` `"storage"` events.
- **Immediate App Shell + Streamed Feed (`src/app/layout.tsx`, `src/app/dashboard/page.tsx`, `DashboardShell.tsx`, `DashboardEventsLoader.tsx`)**: `AppUIProvider` wraps the app globally in `src/app/layout.tsx` (keeping state/context logic cleanly separated from UI), while `DashboardShell` composes `Header`, `HeroSection`, and `Footer` outside `<Suspense>`. Inside `<Suspense fallback={<EventGridSkeleton />}>`, `DashboardEventsLoader` calls `await connection()` (Next.js 16 Cache Components API) and awaits `getEventsInformationUsecase()`, streaming all 16 event cards after ~2.2 seconds—even if JavaScript is disabled.

### 3. Relative Scheduling, Local Timezone Parity & Filtering
- **Relative `daysFromToday` (`src/modules/config/validators/eventFilterRules.ts`)**: Events store integer day offsets (`0`–`38`) rather than fixed dates so `Today`, `This weekend`, and `This month` always return rich matches on any review date. `resolveEventLocalDate`, `isThisWeekendLocal`, and `isThisMonthLocal` normalize to local midnight to handle weekend rollovers and month-end/year-end boundaries cleanly.
- **Zero-Mismatch Client Date (`src/app/dashboard/helpers/useClientLocalDate.ts`)**: Uses `useSyncExternalStore` so SSR and initial hydration match `serverNowIso`, then updates cleanly to the user's browser calendar day without `useEffect` cascading renders.
- **Strict `AND` Filtering (`FilterBar.tsx`, `useEventFilters.ts`, `DashboardInteractiveView.tsx`)**: Combines header search, category pills (with Framer Motion `layoutId` active pill), native `<select>` date filter, INR max-price slider (automatically disabled when `Free events only` is checked), and chronological sort (`daysFromToday` → `startTime` → `title`). Zero matches display `EmptyState.tsx` with a custom sleepy-owl SVG.

### 4. Resilient Bookmarks & Accessible Modal Drawer
- **`createSavedEventsStore` & `useSavedEvents` (`savedEventsHelper.ts`, `useSavedEvents.ts`)**: Uses `useSyncExternalStore` with an injectable storage adapter. Handles corrupt/non-array JSON, deduplicates and prunes unknown IDs on hydration, syncs across tabs via `storage` events, and keeps bookmarks working in-memory with a polite `storageWarning` banner if `localStorage` is blocked or throws `QuotaExceededError`.
- **`SavedEventsDrawer.tsx`**: Full-width on mobile and `420px` above `640px` (`sm:w-105`), using `role="dialog"`, `aria-modal="true"`, `Tab`/`Shift+Tab` focus trapping, `Escape` & backdrop dismissal, body scroll lock, and focus restoration back to the opener button on close.

### 5. Animations, Fine-Pointer Tilt & Accessibility
- **Global & Component Motion**: `AppUIProvider` (`src/common/providers/AppUIProvider.tsx`) wraps the tree in `<MotionConfig reducedMotion="user">`, paired with `useReducedMotion()` checks and a CSS `@media (prefers-reduced-motion: reduce)` rule in `globals.css`.
- **Interactions**: Includes `HeroSection` scroll-triggered SVG parallax (`useScroll` + `useTransform`), staggered `EventGrid` entrance and `AnimatePresence` layout reordering, spring heart pop on `EventCard`, and `±5deg` 3D card tilt in `useEventCard.ts` guarded by `useIsFinePointer()` (`(pointer: fine)` only—disabled on touch devices).
- **Accessibility**: Skip link (`#main-content`), semantic landmarks, single `<h1>`, `44×44px` minimum touch targets on save/action buttons, `aria-pressed` states, `aria-live="polite"` result announcements, and broken-image fallback (`fallback-night-owl.svg`).
- **Turbopack Windows/Node 24 Note**: [next.config.ts](next.config.ts) sets `experimental.turbopackPluginRuntimeStrategy: "forceWorkerThreads"` so `@tailwindcss/turbopack` builds cleanly without Windows loopback `EACCES` socket errors.

---

## Entity-Relationship Diagram & Static Data Endpoint

Night Owl uses **no backend API routes**; all data is served statically from `GET /data/events.json`.

```mermaid
erDiagram
    CATEGORY ||--o{ EVENT : "classifies"
    EVENT ||--o{ EVENT_TAG : "labeled_with"
    TAG ||--o{ EVENT_TAG : "referenced_by"
    EVENT ||--o| SAVED_BOOKMARK : "bookmarked_in_localStorage"

    CATEGORY {
        string key PK "music | comedy | food | film | art"
        string label "Display label from CATEGORY_LABELS"
    }

    EVENT {
        string id PK "Unique identifier (e.g. evt-01)"
        string title "Event title (supports long titles)"
        string category FK "EventCategory union"
        int daysFromToday "Relative offset from local calendar day"
        string startTime "24-hour HH:mm format"
        string venue "Mumbai venue / neighborhood"
        string city "Mumbai"
        number price "INR amount (0 = Free)"
        string image "Local 16:10 artwork path"
        string imageAlt "Descriptive alt text"
        string description "Short event summary"
    }

    TAG {
        string name PK "Normalized lowercase tag slug"
    }

    EVENT_TAG {
        string eventId FK
        string tagName FK
    }

    SAVED_BOOKMARK {
        string storageKey PK "night-owl-saved-events"
        string eventId FK "Stored as deduplicated JSON string[]"
    }
```

### Detailed Documentation Artifacts
- **ER Diagram**: [docs/ER_DIAGRAM.md](docs/ER_DIAGRAM.md)
- **Data & Endpoint Documentation**: [docs/DATA_DOCUMENTATION.md](docs/DATA_DOCUMENTATION.md)
- **Postman Collection**: [docs/night-owl.postman_collection.json](docs/night-owl.postman_collection.json) (`GET {{baseUrl}}/data/events.json`)

---

## Deployment (Vercel)

- **Production URL**: [https://night-owl-event-discovery.vercel.app/](https://night-owl-event-discovery.vercel.app/)
- **Hosting & Build**: Deployed on **Vercel** from `main` using default Next.js build settings (`npm run build`, output `.next`). No environment variables or external databases are required because all event data and artwork load statically from `public/data/events.json` and `public/images/events/`.
- **Endpoint Verification**: Verified `GET /data/events.json` and `GET /images/events/evt-01.jpg` against production using [docs/night-owl.postman_collection.json](docs/night-owl.postman_collection.json) (`baseUrl` set to `https://night-owl-event-discovery.vercel.app`).
