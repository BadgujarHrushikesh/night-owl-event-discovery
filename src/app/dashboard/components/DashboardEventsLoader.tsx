import { connection } from "next/server";
import { getEventsInformationUsecase } from "@/modules/domain/usecases";
import { DashboardInteractiveView } from "./DashboardInteractiveView";

/**
 * Async Server Component boundary wrapped in `<Suspense>`.
 * Calls `connection()` so Next.js 16 Cache Components prerenders the static shell
 * + skeleton fallback, then streams the validated Mumbai events after the simulated delay.
 */
export async function DashboardEventsLoader() {
  await connection();
  const { events, fetchedAtIso } = await getEventsInformationUsecase();

  return (
    <DashboardInteractiveView
      initialEvents={events}
      serverNowIso={fetchedAtIso}
    />
  );
}
