import { SKELETON_COPY } from "@/app/dashboard/constants";
import { cn } from "@/common/helpers";

export interface EventGridSkeletonProps {
  count?: number;
  className?: string;
}

/**
 * Shimmering card-grid placeholder matching the responsive EventGrid layout
 * (`1 / 2 / 3 / 4` columns and `16:10` card media) to avoid layout shift during the ~2.2s load.
 */
export function EventGridSkeleton({
  count = SKELETON_COPY.CARD_COUNT,
  className,
}: EventGridSkeletonProps) {
  const skeletonKeys = Array.from(
    { length: count },
    (_, slot) => `skeleton-card-${slot + 1}`
  );

  return (
    <section
      role="status"
      aria-live="polite"
      aria-label={SKELETON_COPY.STATUS_ANNOUNCEMENT}
      className={cn("w-full", className)}
    >
      <span className="sr-only">{SKELETON_COPY.STATUS_ANNOUNCEMENT}</span>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {skeletonKeys.map((skeletonKey) => (
          <article
            key={skeletonKey}
            aria-hidden="true"
            className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm"
          >
            <div className="aspect-16/10 w-full animate-pulse bg-surface-elevated" />
            <div className="flex flex-1 flex-col gap-3 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="h-5 w-20 animate-pulse rounded-full bg-surface-elevated" />
                <div className="h-5 w-14 animate-pulse rounded-md bg-surface-elevated" />
              </div>
              <div className="space-y-2">
                <div className="h-5 w-11/12 animate-pulse rounded bg-surface-elevated" />
                <div className="h-5 w-3/4 animate-pulse rounded bg-surface-elevated" />
              </div>
              <div className="mt-1 space-y-2">
                <div className="h-4 w-2/3 animate-pulse rounded bg-surface-elevated" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-surface-elevated" />
              </div>
              <div className="mt-auto flex gap-2 pt-2">
                <div className="h-6 w-14 animate-pulse rounded-full bg-surface-elevated" />
                <div className="h-6 w-16 animate-pulse rounded-full bg-surface-elevated" />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
