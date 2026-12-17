"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  CATEGORY_LABELS,
  DASHBOARD_FILTER_COPY,
  DASHBOARD_PRICE_BOUNDS,
  DATE_FILTER_OPTIONS,
} from "@/app/dashboard/constants";
import { countActiveFilters } from "@/app/dashboard/helpers";
import { Button, Dropdown, type DropdownOption } from "@/common/components";
import { cn, formatPriceInr } from "@/common/helpers";
import { CATEGORY_KEYS } from "@/modules/config";
import type {
  CategoryFilterValue,
  DateFilterValue,
  EventFilterState,
} from "@/modules/domain/interfaces";

export interface FilterBarProps {
  filters: EventFilterState;
  onCategoryChange: (category: CategoryFilterValue) => void;
  onDateRangeChange: (dateRange: DateFilterValue) => void;
  onMaxPriceChange: (maxPrice: number) => void;
  onFreeOnlyChange: (freeOnly: boolean) => void;
  onClearAll: () => void;
}

const CATEGORY_OPTIONS: ReadonlyArray<CategoryFilterValue> = [
  "all",
  CATEGORY_KEYS.MUSIC,
  CATEGORY_KEYS.COMEDY,
  CATEGORY_KEYS.FOOD,
  CATEGORY_KEYS.FILM,
  CATEGORY_KEYS.ART,
];

const DATE_DROPDOWN_OPTIONS: ReadonlyArray<DropdownOption> =
  DATE_FILTER_OPTIONS.map((opt) => ({
    value: opt.value,
    label: opt.label,
  }));

/**
 * Accessible multi-criteria filter toolbar with an animated active-category pill,
 * labelled native date `<select>`, INR max-price slider, free-events toggle, and reset action.
 */
export function FilterBar({
  filters,
  onCategoryChange,
  onDateRangeChange,
  onMaxPriceChange,
  onFreeOnlyChange,
  onClearAll,
}: FilterBarProps) {
  const priceSliderId = useId();
  const freeToggleId = useId();
  const priceHintId = useId();
  const prefersReducedMotion = useReducedMotion();

  const activeCount = countActiveFilters(filters);

  return (
    <section
      aria-label="Filter events"
      className="rounded-2xl border border-border bg-surface/90 p-4 shadow-sm sm:p-5"
    >
      <div className="flex flex-col gap-5">
        {/* Category pill selector with animated layoutId indicator */}
        <div className="space-y-2">
          <span className="block text-xs font-semibold uppercase tracking-wider text-muted">
            {DASHBOARD_FILTER_COPY.CATEGORY_LABEL}
          </span>
          <div
            role="group"
            aria-label={DASHBOARD_FILTER_COPY.CATEGORY_LABEL}
            className="flex flex-wrap gap-2"
          >
            {CATEGORY_OPTIONS.map((cat) => {
              const isSelected = filters.category === cat;
              const label = CATEGORY_LABELS[cat] ?? cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onCategoryChange(cat)}
                  className={cn(
                    "relative min-h-11 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer sm:text-sm",
                    isSelected
                      ? "border-accent text-accent-strong-ink"
                      : "border-border-strong bg-surface-elevated/70 text-muted hover:border-accent hover:text-foreground"
                  )}
                >
                  {isSelected ? (
                    <motion.span
                      layoutId={prefersReducedMotion ? undefined : "active-category-pill"}
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-[11px] bg-accent-strong shadow-sm"
                    />
                  ) : null}
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Date, Max Price, Free-Only Toggle, and Clear Controls */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-4">
            <Dropdown
              label={DASHBOARD_FILTER_COPY.DATE_LABEL}
              options={DATE_DROPDOWN_OPTIONS}
              value={filters.dateRange}
              onChange={(event) =>
                onDateRangeChange(event.target.value as DateFilterValue)
              }
            />
          </div>

          <div className="space-y-1.5 md:col-span-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={priceSliderId}
                className="text-xs font-semibold uppercase tracking-wider text-muted"
              >
                {DASHBOARD_FILTER_COPY.MAX_PRICE_LABEL}
              </label>
              <span
                className={cn(
                  "font-mono text-xs font-bold",
                  filters.freeOnly ? "text-subtle" : "text-amber-text"
                )}
              >
                {filters.freeOnly
                  ? formatPriceInr(0)
                  : `Up to ${formatPriceInr(filters.maxPrice)}`}
              </span>
            </div>

            <div className="flex min-h-11 items-center rounded-xl border border-border-strong bg-surface px-3.5">
              <input
                id={priceSliderId}
                type="range"
                min={DASHBOARD_PRICE_BOUNDS.MIN}
                max={DASHBOARD_PRICE_BOUNDS.MAX}
                step={DASHBOARD_PRICE_BOUNDS.STEP}
                value={filters.freeOnly ? 0 : filters.maxPrice}
                disabled={filters.freeOnly}
                aria-describedby={filters.freeOnly ? priceHintId : undefined}
                onChange={(event) => onMaxPriceChange(Number(event.target.value))}
                className="h-2 w-full cursor-pointer accent-accent disabled:cursor-not-allowed disabled:opacity-45"
              />
            </div>

            {filters.freeOnly ? (
              <p id={priceHintId} className="text-[11px] text-subtle">
                {DASHBOARD_FILTER_COPY.FREE_ONLY_HINT}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 md:col-span-4 md:justify-end">
            <label
              htmlFor={freeToggleId}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-border-strong bg-surface px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:border-accent"
            >
              <input
                id={freeToggleId}
                type="checkbox"
                checked={filters.freeOnly}
                onChange={(event) => onFreeOnlyChange(event.target.checked)}
                className="h-4 w-4 rounded border-border-strong accent-amber cursor-pointer"
              />
              <span>{DASHBOARD_FILTER_COPY.FREE_ONLY_LABEL}</span>
            </label>

            {activeCount > 0 ? (
              <Button
                variant="ghost"
                size="md"
                onClick={onClearAll}
                className="text-lavender hover:text-foreground"
              >
                {DASHBOARD_FILTER_COPY.CLEAR_FILTERS_LABEL} ({activeCount})
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
