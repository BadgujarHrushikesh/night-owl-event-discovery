import { Suspense } from "react";
import { DashboardEventsLoader } from "./components/DashboardEventsLoader";
import { DashboardShell } from "./components/DashboardShell";
import { EventGridSkeleton } from "./components/EventGridSkeleton";
import { HeroSection } from "./components/HeroSection";

/**
 * Event Discovery Dashboard route (`/dashboard`), also rendered at `/` via `src/app/page.tsx`.
 * Header and Hero stay in the static shell while `DashboardEventsLoader` streams via `<Suspense>`.
 */
export default function DashboardPage() {
  return (
    <DashboardShell hero={<HeroSection />}>
      <Suspense fallback={<EventGridSkeleton />}>
        <DashboardEventsLoader />
      </Suspense>
    </DashboardShell>
  );
}
