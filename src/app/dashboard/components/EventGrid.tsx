"use client";

import type { EventClientModel } from "@/modules/domain/interfaces";
import { EventCard } from "./EventCard";

export interface EventGridProps {
  events: ReadonlyArray<EventClientModel>;
  savedIds: ReadonlySet<string>;
  onToggleSave: (eventId: string) => void;
  referenceDate: Date;
}

/**
 * Responsive event grid: 1 column mobile, 2 tablet (`sm`), 3 (`lg`), 4 (`xl`).
 */
export function EventGrid({
  events,
  savedIds,
  onToggleSave,
  referenceDate,
}: EventGridProps) {
  return (
    <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {events.map((event) => (
        <li key={event.id} className="min-w-0">
          <EventCard
            event={event}
            isSaved={savedIds.has(event.id)}
            onToggleSave={onToggleSave}
            referenceDate={referenceDate}
          />
        </li>
      ))}
    </ul>
  );
}
