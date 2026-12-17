import { EventGridSkeleton } from "@/app/dashboard/components/EventGridSkeleton";

/**
 * Route-level Next.js loading fallback for `/dashboard`.
 */
export default function DashboardLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-3">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-surface-elevated" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded bg-surface-elevated" />
      </div>
      <EventGridSkeleton />
    </div>
  );
}
