"use client";

import { useId } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  A11Y_LABELS,
  APP_META,
  APP_ROUTES,
  LANDMARK_IDS,
} from "@/common/constants";
import { cn } from "@/common/helpers";
import { Button } from "./Button";
import { OwlLogo } from "./OwlLogo";
import { ThemeToggle } from "./ThemeToggle";

export interface HeaderProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  savedCount?: number;
  savedLabel?: string;
  onOpenSaved?: () => void;
  className?: string;
}

/**
 * Reusable sticky glassmorphic application header with skip-to-content link,
 * animated OwlLogo, accessible search input, theme toggle, and Saved trigger.
 */
export function Header({
  searchValue = "",
  onSearchChange,
  searchPlaceholder = "Search events...",
  savedCount = 0,
  savedLabel = "Saved",
  onOpenSaved,
  className,
}: HeaderProps) {
  const searchInputId = useId();
  const prefersReducedMotion = useReducedMotion();

  return (
    <>
      <a
        href={`#${LANDMARK_IDS.MAIN_CONTENT}`}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-amber focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-amber-ink focus:shadow-lg"
      >
        {A11Y_LABELS.SKIP_TO_CONTENT}
      </a>

      <motion.header
        initial={prefersReducedMotion ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className={cn(
          "sticky top-0 z-40 border-b border-border bg-surface-glass backdrop-blur-md transition-colors duration-300",
          className
        )}
      >
        <nav
          aria-label={A11Y_LABELS.PRIMARY_NAV}
          className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8"
        >
          <Link
            href={APP_ROUTES.HOME}
            className="flex items-center gap-3 rounded-xl py-0.5 pr-2 transition-opacity hover:opacity-90"
          >
            <OwlLogo size={40} />
            <div className="leading-tight">
              <span className="block font-display text-lg font-bold tracking-tight text-foreground">
                {APP_META.NAME}
              </span>
              <span className="block text-[11px] font-medium uppercase tracking-widest text-muted">
                {APP_META.SUBTITLE}
              </span>
            </div>
          </Link>

          <div className="order-3 w-full md:order-2 md:max-w-md md:flex-1">
            <label htmlFor={searchInputId} className="sr-only">
              {A11Y_LABELS.HEADER_SEARCH_LABEL}
            </label>
            <div className="relative flex items-center">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 text-muted"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-4 w-4"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" strokeLinecap="round" />
                </svg>
              </span>
              <input
                id={searchInputId}
                type="search"
                value={searchValue}
                onChange={(event) => onSearchChange?.(event.target.value)}
                placeholder={searchPlaceholder}
                className="min-h-11 w-full rounded-xl border border-border-strong bg-surface pl-10 pr-10 text-sm text-foreground placeholder:text-subtle transition-colors hover:border-accent focus:border-accent [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
              />
              {searchValue ? (
                <button
                  type="button"
                  onClick={() => onSearchChange?.("")}
                  aria-label="Clear search query"
                  className="absolute right-1.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-surface-elevated hover:text-foreground"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-4 w-4"
                  >
                    <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                  </svg>
                </button>
              ) : null}
            </div>
          </div>

          <div className="order-2 flex items-center gap-2 md:order-3">
            <ThemeToggle />
            <Button
              variant="secondary"
              size="md"
              onClick={onOpenSaved}
              aria-label={`${A11Y_LABELS.OPEN_SAVED_DRAWER} (${savedCount})`}
              leftIcon={
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill={savedCount > 0 ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="2"
                  className={cn(
                    "h-4 w-4 transition-transform duration-200",
                    savedCount > 0 ? "scale-110 text-amber" : "text-lavender"
                  )}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 20.5s-7-4.35-9.2-8.2A5.3 5.3 0 0 1 12 6.4a5.3 5.3 0 0 1 9.2 5.9C19 16.15 12 20.5 12 20.5Z"
                  />
                </svg>
              }
            >
              <span>{savedLabel}</span>
              <motion.span
                key={savedCount}
                initial={prefersReducedMotion ? false : { scale: 0.75 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 450, damping: 20 }}
                className="inline-flex min-w-6 items-center justify-center rounded-full bg-accent-strong px-1.5 py-0.5 font-mono text-xs font-semibold text-accent-strong-ink"
              >
                {savedCount}
              </motion.span>
            </Button>
          </div>
        </nav>
      </motion.header>
    </>
  );
}
