import { connection } from "next/server";
import { formatPriceInr } from "@/common/helpers";
import { getEventsAction } from "@/modules/data/actions";

/**
 * Async Server Component boundary wrapped in `<Suspense>`.
 * Calls `connection()` so Next.js 16 Cache Components prerenders the static shell
 * + skeleton fallback, then streams the validated Mumbai events after the simulated delay.
 */
export async function DashboardEventsLoader() {
  await connection();
  const { events, totalCount } = await getEventsAction();

  return (
    <section aria-label="Loaded Mumbai events" className="space-y-4">
      <p className="text-sm text-muted">
        Loaded <span className="font-semibold text-foreground">{totalCount}</span>{" "}
        curated Mumbai events from local JSON.
      </p>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {events.map((event) => (
          <article
            key={event.id}
            className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-4"
          >
            <div className="space-y-1.5">
              <span className="inline-block rounded-full bg-surface-elevated px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide text-lavender">
                {event.category}
              </span>
              <h2 className="font-display text-base font-semibold text-foreground">
                {event.title}
              </h2>
              <p className="text-sm text-muted">
                {event.venue}, {event.city}
              </p>
            </div>
            <p className="mt-3 text-sm font-semibold text-amber-text">
              {formatPriceInr(event.price)}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
