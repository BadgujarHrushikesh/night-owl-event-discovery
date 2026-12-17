# Data & Static Endpoint Documentation

Night Owl Event Discovery uses **no backend server or Next.js API routes** (`ASSIGNMENT.md` constraint: *"No backend APIs; local JSON only"*). All event records live in `public/data/events.json` and are served statically at `/data/events.json`.

---

## 1. Static Endpoint

- **Method & Path**: `GET /data/events.json`
- **Local URL**: `http://localhost:3000/data/events.json`
- **Production URL**: `https://<your-deployment>.vercel.app/data/events.json`
- **Content-Type**: `application/json`
- **Response Shape**: JSON array of `EventServerDto` objects (`16` curated Mumbai events).

### Example Record

```json
{
  "id": "evt-01",
  "title": "Late-Night Brass & Nu-Jazz Session",
  "category": "music",
  "daysFromToday": 0,
  "startTime": "20:30",
  "venue": "Bandra Base Terrace",
  "city": "Mumbai",
  "price": 799,
  "tags": ["jazz", "live-band", "rooftop"],
  "image": "/images/events/evt-01.jpg",
  "imageAlt": "Warm amber-lit Mumbai rooftop terrace with a live brass and jazz trio performing against a deep indigo night skyline",
  "description": "Six-piece Mumbai brass collective blending improvisational nu-jazz, Konkani rhythms, and warm analog keys under Bandra's night sky."
}
```

---

## 2. Schema & Runtime Validation (`validateEventsPayload`)

Every payload passes through `src/modules/domain/validators/event.validator.ts` inside `eventsRepository`:

| Field | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `string` | Required, non-empty, unique across all records |
| `title` | `string` | Required, non-empty |
| `category` | `EventCategory` | `"music" \| "comedy" \| "food" \| "film" \| "art"` |
| `daysFromToday` | `number` | Integer (`0` = today, `1` = tomorrow, etc.) |
| `startTime` | `string` | 24-hour `"HH:mm"` (`00:00`–`23:59`) |
| `venue` | `string` | Required, non-empty |
| `city` | `string` | Required (`"Mumbai"`) |
| `price` | `number` | Finite number `>= 0` in INR (`0` = Free) |
| `tags` | `string[]` | Non-empty array of non-empty strings |
| `image` | `string` | Local `/images/events/...` path |
| `imageAlt` | `string` | Descriptive accessible alt text |
| `description` | `string` | Non-empty summary |

---

## 3. Data Pipeline & Future Backend Migration

The UI never imports `events.json` directly. Data flows strictly through:

```text
DashboardEventsLoader (RSC + Suspense)
  └─▶ getEventsAction (src/modules/data/actions/events.actions.ts)
        └─▶ eventsRepository (validates + maps Server DTO -> EventClientModel)
              └─▶ eventsService (src/modules/data/services/events.service.ts)
                    └─▶ readLocalEventsJsonPayload + FetchService (2200ms simulated delay)
```

- **Server DTO → Client Mapper (`src/modules/domain/mappers/event.mapper.ts`)**: `extractEventRecordsFromPayload` accepts either a bare JSON array or an enveloped `{ data: [...], meta: {...} }` REST response, and `mapEventDtoToClient` strips any backend-only metadata (`internalCode`, `organizerEmail`, `capacity`, `audit`) before data reaches UI components.
- **Migrating to a live API later**: Point `eventsService.fetchRawEvents` at `fetchService.get("/api/events")`—no repository, action, or React component changes are required.
