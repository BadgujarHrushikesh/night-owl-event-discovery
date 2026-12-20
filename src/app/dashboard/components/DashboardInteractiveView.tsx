"use client";

import { useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { DASHBOARD_FILTER_COPY } from "@/app/dashboard/constants";
import {
  useClientLocalDate,
  useEventFilters,
  useSavedEvents,
} from "@/app/dashboard/helpers";
import { useAppUI } from "@/common/providers";
import type { EventClientModel } from "@/modules/domain/interfaces";
import { EmptyState } from "./EmptyState";
import { EventGrid } from "./EventGrid";
import { FilterBar } from "./FilterBar";
import { SavedEventsDrawer } from "./SavedEventsDrawer";

export interface DashboardInteractiveViewProps {
  initialEvents: ReadonlyArray<EventClientModel>;
  serverNowIso: string;
}

/**
 * Client coordinator for the streamed dashboard feed.
 * Integrates `useEventFilters`, persistent cross-tab `useSavedEvents`, FilterBar, EmptyState, and SavedEventsDrawer.
 */
export function DashboardInteractiveView({
  initialEvents,
  serverNowIso,
}: DashboardInteractiveViewProps) {
  const {
    searchQuery,
    setSearchQuery,
    setSavedCount,
    isSavedDrawerOpen,
    closeSavedDrawer,
  } = useAppUI();
  const prefersReducedMotion = useReducedMotion();
  const referenceDate = useClientLocalDate(serverNowIso);
  const {
    savedIds,
    savedEvents,
    savedCount,
    storageWarning,
    toggleSave,
    removeSaved,
    clearSaved,
  } = useSavedEvents(initialEvents);

  const {
    filters,
    visibleEvents,
    setCategory,
    setDateRange,
    setMaxPrice,
    setFreeOnly,
    handleClearAllFilters,
  } = useEventFilters({
    events: initialEvents,
    referenceDate,
    searchQuery,
    onResetSearch: setSearchQuery,
  });

  useEffect(() => {
    setSavedCount(savedCount);
  }, [savedCount, setSavedCount]);

  const countWord =
    visibleEvents.length === 1
      ? DASHBOARD_FILTER_COPY.EVENT_SINGULAR
      : DASHBOARD_FILTER_COPY.EVENT_PLURAL;

  return (
    <div className="space-y-6">
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="flex flex-wrap items-end justify-between gap-3"
      >
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {DASHBOARD_FILTER_COPY.SECTION_HEADING}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {DASHBOARD_FILTER_COPY.SECTION_SUBHEADING}
          </p>
        </div>

        <p
          aria-live="polite"
          className="rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-muted"
        >
          {DASHBOARD_FILTER_COPY.SHOWING_PREFIX}{" "}
          <span className="font-mono font-bold text-foreground">
            {visibleEvents.length}
          </span>{" "}
          {countWord} • {DASHBOARD_FILTER_COPY.SORTED_BY_LABEL}
        </p>
      </motion.div>

      <FilterBar
        filters={filters}
        onCategoryChange={setCategory}
        onDateRangeChange={setDateRange}
        onMaxPriceChange={setMaxPrice}
        onFreeOnlyChange={setFreeOnly}
        onClearAll={handleClearAllFilters}
      />

      {visibleEvents.length === 0 ? (
        <EmptyState onClearFilters={handleClearAllFilters} />
      ) : (
        <EventGrid
          events={visibleEvents}
          savedIds={savedIds}
          onToggleSave={toggleSave}
          referenceDate={referenceDate}
        />
      )}

      <SavedEventsDrawer
        isOpen={isSavedDrawerOpen}
        onClose={closeSavedDrawer}
        savedEvents={savedEvents}
        onRemoveSaved={removeSaved}
        onClearSaved={clearSaved}
        storageWarning={storageWarning}
        referenceDate={referenceDate}
      />
    </div>
  );
}
