import { Suspense } from "react";
import { APP_META, LANDMARK_IDS } from "@/common/constants";
import { DashboardEventsLoader } from "./components/DashboardEventsLoader";
import { EventGridSkeleton } from "./components/EventGridSkeleton";

/**
 * Event Discovery Dashboard route (`/dashboard`), also rendered at `/` via `src/app/page.tsx`.
 */
export default function DashboardPage() {
  return (
    <main
      id={LANDMARK_IDS.MAIN_CONTENT}
      className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8"
    >
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-text">
          {APP_META.SUBTITLE}
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {APP_META.NAME}
        </h1>
        <p className="max-w-2xl text-sm text-muted sm:text-base">
          {APP_META.TAGLINE}
        </p>
      </header>

      <Suspense fallback={<EventGridSkeleton />}>
        <DashboardEventsLoader />
      </Suspense>
    </main>
  );
}
