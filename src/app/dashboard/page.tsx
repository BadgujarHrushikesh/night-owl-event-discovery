import { Suspense } from "react";
import { DashboardChrome, DashboardUIProvider } from "./components/DashboardUIContext";
import { DashboardEventsLoader } from "./components/DashboardEventsLoader";
import { EventGridSkeleton } from "./components/EventGridSkeleton";
import { HeroSection } from "./components/HeroSection";

/**
 * Event Discovery Dashboard route (`/dashboard`), also rendered at `/` via `src/app/page.tsx`.
 * Header and Hero stay in the static shell while `DashboardEventsLoader` streams via `<Suspense>`.
 */
export default function DashboardPage() {
  return (
    <DashboardUIProvider>
      <DashboardChrome hero={<HeroSection />}>
        <Suspense fallback={<EventGridSkeleton />}>
          <DashboardEventsLoader />
        </Suspense>
      </DashboardChrome>
    </DashboardUIProvider>
  );
}
