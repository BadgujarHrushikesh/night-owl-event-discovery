# Night Owl build prompt

Read ASSIGNMENT.md too. If they conflict, ASSIGNMENT.md wins.

## Working rules
- Act as a senior UI engineer. Night Owl lets people discover, filter and save local events.
- Do one phase, then stop. Explain the code simply, say how to check it, and wait for "next". Ask instead of guessing.
- Run lint, type check and build after each phase. Never claim something was tested unless you ran it.
- No templates or cloned repositories.

## Stack
Next.js App Router, TypeScript strict (no any), Tailwind CSS, Framer Motion. No backend, API routes or external data. Justify any extra dependency.

## Data
- At least 16 events in public/data/events.json, imported by the app.
- Fields: id, title, category (music, comedy, food, film, art), daysFromToday, startTime, venue, city, price (rupees, 0 = free), tags, image, imageAlt, description.
- Compute dates from daysFromToday so filters work on any review day.
- Include today, weekend, this month, next month, free events and a very long title.
- Original or licensed local images.

## Design
Dark-first: navy #12102e, surface #1d1b45, purple #8b7cf6, lavender #c9c1ff, amber #ffbe3d, plus an accessible light theme. Original SVG owl logo and sleepy owl empty state.

## Accessibility (WCAG 2.2 AA)
Landmarks, one h1, skip link, full keyboard use, visible focus, labelled native controls, aria-pressed on save, polite announcements. Drawer: modal, focus trap, Escape, scroll lock, focus return.

## Edge cases
Blocked, full or invalid localStorage; unknown saved IDs; two tabs in sync; no theme flash or hydration mismatch; local timezone; weekend or month-end boundaries; zero, one and many results; rapid clicks; broken image; long text; 200% zoom; JavaScript disabled.

## Phases
0. Questions (city, currency, fonts, images, package manager, API expectation) and plan. No code.
1. Setup, types, data, data validator, theme tokens.
2. Header (animated logo, search, theme toggle, Saved count) and hero (animated skyline, headline, CTA).
3. Cards and grid: 1 column mobile, 2 tablet, 3-4 desktop; 16:10 images; 44px save button.
4. Filters: search, category, date (any, today, this weekend, this month), max price, free only (disables price). Combine with AND, sort by date, show count, clear button, empty state. Unit test with a fixed clock.
5. useSavedEvents and drawer (full width on mobile, 420px above 640px) with remove and empty message.
6. Animation: page load, stagger, hover, heart pop, drawer, layout reorder, theme transition, scroll parallax, card tilt (fine pointer only). Respect reduced motion.
7. Quality: tests, build, widths 320, 375, 768, 1024, 1280, 1920, keyboard and both themes. Report only real results.
8. README with code explanations and AI use, Mermaid ER diagram, data documentation (no backend API), Postman GET for /data/events.json, Vercel steps, 3-5 minute video script.

## Done
Finish with a table of every assignment requirement: file, and done / not done / not verified.
