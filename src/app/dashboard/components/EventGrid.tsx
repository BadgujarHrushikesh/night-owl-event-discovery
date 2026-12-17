"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { EventClientModel } from "@/modules/domain/interfaces";
import { EventCard } from "./EventCard";

export interface EventGridProps {
  events: ReadonlyArray<EventClientModel>;
  savedIds: ReadonlySet<string>;
  onToggleSave: (eventId: string) => void;
  referenceDate: Date;
}

/**
 * Responsive event grid (`1 / 2 / 3 / 4` columns) with staggered entrance
 * and smooth animated filtering/reordering respecting `prefers-reduced-motion`.
 */
export function EventGrid({
  events,
  savedIds,
  onToggleSave,
  referenceDate,
}: EventGridProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <AnimatePresence mode="popLayout" initial={!prefersReducedMotion}>
        {events.map((event, index) => (
          <motion.li
            key={event.id}
            layout={prefersReducedMotion ? false : "position"}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? undefined
                : { opacity: 0, scale: 0.95, transition: { duration: 0.16 } }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : 0.28,
              delay: prefersReducedMotion ? 0 : Math.min(index * 0.04, 0.32),
              ease: "easeOut",
            }}
            className="min-w-0"
          >
            <EventCard
              event={event}
              isSaved={savedIds.has(event.id)}
              onToggleSave={onToggleSave}
              referenceDate={referenceDate}
            />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
