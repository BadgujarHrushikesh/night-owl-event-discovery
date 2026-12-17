import { EventGridSkeleton } from "@/app/dashboard/components/EventGridSkeleton";
import { Footer, Header } from "@/common/components";
import { LANDMARK_IDS } from "@/common/constants";

/**
 * Route-level Next.js loading fallback for `/dashboard`.
 */
export default function DashboardLoading() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main
        id={LANDMARK_IDS.MAIN_CONTENT}
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8"
      >
        <div className="mb-8 space-y-3">
          <div className="h-8 w-56 animate-pulse rounded-lg bg-surface-elevated" />
          <div className="h-4 w-80 max-w-full animate-pulse rounded bg-surface-elevated" />
        </div>
        <EventGridSkeleton />
      </main>
      <Footer />
    </div>
  );
}
