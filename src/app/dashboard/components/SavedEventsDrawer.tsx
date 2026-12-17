"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CATEGORY_LABELS, SAVED_DRAWER_COPY } from "@/app/dashboard/constants";
import { formatEventSchedule } from "@/app/dashboard/helpers";
import { Button } from "@/common/components";
import { formatPriceInr } from "@/common/helpers";
import { DATA_SOURCE_CONFIG } from "@/modules/config";
import type { EventClientModel } from "@/modules/domain/interfaces";

export interface SavedEventsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  savedEvents: ReadonlyArray<EventClientModel>;
  onRemoveSaved: (eventId: string) => void;
  onClearSaved: () => void;
  storageWarning: boolean;
  referenceDate: Date;
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

interface SavedDrawerItemProps {
  event: EventClientModel;
  referenceDate: Date;
  onRemove: (eventId: string) => void;
  prefersReducedMotion: boolean | null;
}

function SavedDrawerItem({
  event,
  referenceDate,
  onRemove,
  prefersReducedMotion,
}: SavedDrawerItemProps) {
  const [imgSrc, setImgSrc] = useState<string>(event.image);
  const schedule = formatEventSchedule(
    event.daysFromToday,
    event.startTime,
    referenceDate
  );

  return (
    <motion.li
      layout={prefersReducedMotion ? false : "position"}
      initial={prefersReducedMotion ? false : { opacity: 0, x: 14 }}
      animate={{ opacity: 1, x: 0 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0, x: 24 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
      className="flex gap-3 rounded-2xl border border-border bg-surface-elevated/60 p-3"
    >
      <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-surface">
        <Image
          src={imgSrc}
          alt={event.imageAlt}
          fill
          sizes="112px"
          unoptimized={imgSrc.endsWith(".svg")}
          onError={() => setImgSrc(DATA_SOURCE_CONFIG.FALLBACK_EVENT_IMAGE)}
          className="object-cover"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-1.5">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-lavender">
            {CATEGORY_LABELS[event.category] ?? event.category}
          </span>
          <h3 className="break-words font-display text-sm font-bold leading-snug text-foreground">
            {event.title}
          </h3>
          <p className="mt-0.5 truncate text-xs text-muted">
            {schedule.dateLabel} • {schedule.timeLabel}
          </p>
          <p className="truncate text-xs text-subtle">{event.venue}</p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="font-mono text-xs font-bold text-amber-text">
            {formatPriceInr(event.price)}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onRemove(event.id)}
            aria-label={`${SAVED_DRAWER_COPY.REMOVE_LABEL} ${event.title}`}
            className="min-h-11 px-3 text-xs text-danger hover:bg-danger/10"
          >
            {SAVED_DRAWER_COPY.REMOVE_LABEL}
          </Button>
        </div>
      </div>
    </motion.li>
  );
}

/**
 * Accessible modal slide-out drawer for saved events with smooth Framer Motion
 * slide/backdrop transitions, focus trap, Escape close, scroll lock, and focus return.
 */
export function SavedEventsDrawer({
  isOpen,
  onClose,
  savedEvents,
  onRemoveSaved,
  onClearSaved,
  storageWarning,
  referenceDate,
}: SavedEventsDrawerProps) {
  const titleId = useId();
  const subtitleId = useId();
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !drawerRef.current) {
        return;
      }

      const focusable = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);

      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocusRef.current?.focus();
      previousFocusRef.current = null;
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen ? (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            aria-hidden="true"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#08071a]/75 backdrop-blur-sm"
          />

          {/* Drawer panel: full width on mobile, 420px above 640px (`sm`) */}
          <motion.div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={subtitleId}
            initial={prefersReducedMotion ? false : { x: "100%" }}
            animate={{ x: 0 }}
            exit={prefersReducedMotion ? undefined : { x: "100%" }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 360, damping: 36 }
            }
            className="relative z-10 flex h-full w-full flex-col border-l border-border-strong bg-surface shadow-2xl sm:w-[420px]"
          >
            <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2
                    id={titleId}
                    className="font-display text-xl font-bold text-foreground"
                  >
                    {SAVED_DRAWER_COPY.TITLE}
                  </h2>
                  <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-accent-strong px-2 py-0.5 font-mono text-xs font-semibold text-accent-strong-ink">
                    {savedEvents.length}
                  </span>
                </div>
                <p id={subtitleId} className="mt-1 text-xs text-muted">
                  {SAVED_DRAWER_COPY.SUBTITLE}
                </p>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label={SAVED_DRAWER_COPY.CLOSE_LABEL}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border-strong text-muted transition-colors hover:border-accent hover:bg-surface-elevated hover:text-foreground cursor-pointer"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-5 w-5"
                >
                  <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                </svg>
              </button>
            </div>

            {storageWarning ? (
              <div
                role="status"
                className="mx-5 mt-4 rounded-xl border border-amber/40 bg-amber/10 px-3.5 py-2.5 text-xs text-amber-text"
              >
                {SAVED_DRAWER_COPY.STORAGE_WARNING}
              </div>
            ) : null}

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {savedEvents.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-border-strong bg-surface-elevated text-amber">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-7 w-7"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 20.5s-7-4.35-9.2-8.2A5.3 5.3 0 0 1 12 6.4a5.3 5.3 0 0 1 9.2 5.9C19 16.15 12 20.5 12 20.5Z"
                      />
                    </svg>
                  </div>
                  <h3 className="font-display text-lg font-bold text-foreground">
                    {SAVED_DRAWER_COPY.EMPTY_TITLE}
                  </h3>
                  <p className="mt-2 max-w-xs text-xs leading-relaxed text-muted">
                    {SAVED_DRAWER_COPY.EMPTY_DESCRIPTION}
                  </p>
                  <Button
                    variant="amber"
                    size="md"
                    onClick={onClose}
                    className="mt-5"
                  >
                    Explore events
                  </Button>
                </div>
              ) : (
                <ul className="space-y-3">
                  <AnimatePresence mode="popLayout">
                    {savedEvents.map((event) => (
                      <SavedDrawerItem
                        key={event.id}
                        event={event}
                        referenceDate={referenceDate}
                        onRemove={onRemoveSaved}
                        prefersReducedMotion={prefersReducedMotion}
                      />
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {savedEvents.length > 0 ? (
              <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-4">
                <span className="text-xs text-muted">
                  {savedEvents.length}{" "}
                  {savedEvents.length === 1 ? "event" : "events"} saved
                </span>
                <Button variant="outline" size="sm" onClick={onClearSaved}>
                  Clear all
                </Button>
              </div>
            ) : null}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
