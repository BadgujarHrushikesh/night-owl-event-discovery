"use client";

import { useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { CATEGORY_LABELS, EVENT_CARD_COPY } from "@/app/dashboard/constants";
import {
  CATEGORY_BADGE_CLASSES,
  formatEventSchedule,
  getRelativeDayBadge,
  useIsFinePointer,
} from "@/app/dashboard/helpers";
import { cn, formatPriceInr } from "@/common/helpers";
import { DATA_SOURCE_CONFIG } from "@/modules/config";
import type { EventClientModel } from "@/modules/domain/interfaces";

export interface EventCardProps {
  event: EventClientModel;
  isSaved: boolean;
  onToggleSave: (eventId: string) => void;
  referenceDate: Date;
  className?: string;
}

const MAX_TILT_DEGREES = 5;

/**
 * Responsive event card with `16:10` image, broken-image fallback,
 * pointer-only 3D tilt, animated heart pop on save, and 44×44px accessible controls.
 */
export function EventCard({
  event,
  isSaved,
  onToggleSave,
  referenceDate,
  className,
}: EventCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const [imgSrc, setImgSrc] = useState<string>(event.image);
  const [hasImageError, setHasImageError] = useState<boolean>(false);
  const prefersReducedMotion = useReducedMotion();
  const isFinePointer = useIsFinePointer();
  const enableTilt = isFinePointer && !prefersReducedMotion;

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 260, damping: 22 });
  const smoothY = useSpring(pointerY, { stiffness: 260, damping: 22 });
  const rotateY = useTransform(
    smoothX,
    [-0.5, 0.5],
    [-MAX_TILT_DEGREES, MAX_TILT_DEGREES]
  );
  const rotateX = useTransform(
    smoothY,
    [-0.5, 0.5],
    [MAX_TILT_DEGREES, -MAX_TILT_DEGREES]
  );

  const schedule = formatEventSchedule(
    event.daysFromToday,
    event.startTime,
    referenceDate
  );
  const urgencyBadge = getRelativeDayBadge(event.daysFromToday);
  const categoryLabel = CATEGORY_LABELS[event.category] ?? event.category;
  const formattedPrice = formatPriceInr(event.price);
  const isFree = event.price <= 0;

  const saveButtonLabel = isSaved
    ? `${EVENT_CARD_COPY.SAVED_ACTION}: ${event.title}`
    : `${EVENT_CARD_COPY.SAVE_ACTION}: ${event.title}`;

  const handleImageError = (): void => {
    if (!hasImageError) {
      setHasImageError(true);
      setImgSrc(DATA_SOURCE_CONFIG.FALLBACK_EVENT_IMAGE);
    }
  };

  const handlePointerMove = (e: PointerEvent<HTMLElement>): void => {
    if (!enableTilt || e.pointerType !== "mouse" || !cardRef.current) {
      return;
    }
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return;
    }
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(normX);
    pointerY.set(normY);
  };

  const handlePointerLeave = (): void => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <motion.article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        enableTilt
          ? {
              transformPerspective: 900,
              rotateX,
              rotateY,
            }
          : undefined
      }
      whileHover={prefersReducedMotion ? undefined : { y: -4 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)] transition-colors duration-200 hover:border-border-strong",
        className
      )}
    >
      {/* 16:10 responsive media frame */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-elevated">
        <Image
          src={imgSrc}
          alt={hasImageError ? EVENT_CARD_COPY.IMAGE_UNAVAILABLE_ALT : event.imageAlt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
          unoptimized={imgSrc.endsWith(".svg")}
          onError={handleImageError}
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#12102e]/85 via-transparent to-[#12102e]/40"
        />

        {/* Top-left category & urgency badges */}
        <div className="absolute left-3 top-3 flex max-w-[calc(100%-4.5rem)] flex-wrap items-center gap-1.5">
          <span
            className={cn(
              "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide backdrop-blur-md",
              CATEGORY_BADGE_CLASSES[event.category]
            )}
          >
            {categoryLabel}
          </span>
          {urgencyBadge ? (
            <span className="inline-flex items-center rounded-full bg-amber px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-ink shadow-sm">
              {urgencyBadge}
            </span>
          ) : null}
        </div>

        {/* Top-right 44×44px accessible Save button with animated heart pop */}
        <motion.button
          type="button"
          onClick={() => onToggleSave(event.id)}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.88 }}
          aria-pressed={isSaved}
          aria-label={saveButtonLabel}
          title={saveButtonLabel}
          className={cn(
            "absolute right-2.5 top-2.5 flex h-11 w-11 items-center justify-center rounded-xl border backdrop-blur-md transition-colors cursor-pointer",
            isSaved
              ? "border-amber/70 bg-amber text-amber-ink shadow-md"
              : "border-white/20 bg-[#12102e]/75 text-white hover:border-amber/70 hover:text-amber"
          )}
        >
          <motion.svg
            key={isSaved ? "saved" : "unsaved"}
            initial={
              prefersReducedMotion
                ? false
                : isSaved
                  ? { scale: 0.6 }
                  : { scale: 0.9 }
            }
            animate={
              prefersReducedMotion
                ? undefined
                : isSaved
                  ? { scale: [1, 1.32, 0.94, 1] }
                  : { scale: 1 }
            }
            transition={{ duration: 0.34, ease: "easeOut" }}
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill={isSaved ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 20.5s-7-4.35-9.2-8.2A5.3 5.3 0 0 1 12 6.4a5.3 5.3 0 0 1 9.2 5.9C19 16.15 12 20.5 12 20.5Z"
            />
          </motion.svg>
        </motion.button>
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-2 text-xs">
          <time
            dateTime={schedule.isoDate}
            suppressHydrationWarning
            className="inline-flex items-center gap-1.5 font-mono font-medium text-lavender"
          >
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
            <span>
              {schedule.dateLabel} • {schedule.timeLabel}
            </span>
          </time>

          <span
            className={cn(
              "shrink-0 rounded-lg px-2.5 py-0.5 font-mono text-xs font-bold",
              isFree
                ? "bg-emerald-500/20 text-emerald-300 [html[data-theme='light']_&]:bg-emerald-100 [html[data-theme='light']_&]:text-emerald-800"
                : "bg-surface-elevated text-amber-text"
            )}
          >
            {formattedPrice}
          </span>
        </div>

        <h3
          title={event.title}
          className="line-clamp-2 break-words font-display text-base font-bold leading-snug text-foreground sm:text-lg"
        >
          {event.title}
        </h3>

        <p className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-muted">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-3.5 w-3.5 shrink-0 text-accent"
          >
            <path
              fillRule="evenodd"
              d="m9.69 18.933.003.001C9.89 19.02 10 19 10 19s.11.02.308-.066l.002-.001.006-.003.018-.008a5.741 5.741 0 0 0 .281-.14c.186-.096.446-.24.757-.433.62-.384 1.445-.966 2.274-1.765C15.302 14.988 17 12.493 17 9A7 7 0 1 0 3 9c0 3.492 1.698 5.988 3.355 7.584a13.731 13.731 0 0 0 2.273 1.765 11.842 11.842 0 0 0 .976.544l.062.029.018.008.006.003ZM10 11.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5Z"
              clipRule="evenodd"
            />
          </svg>
          <span className="truncate">
            {event.venue}, {event.city}
          </span>
        </p>

        <p className="line-clamp-2 text-xs leading-relaxed text-subtle">
          {event.description}
        </p>

        <ul
          aria-label="Event tags"
          className="mt-auto flex flex-wrap gap-1.5 pt-1"
        >
          {event.tags.slice(0, 3).map((tag) => (
            <li
              key={tag}
              className="rounded-full border border-border bg-surface-elevated/70 px-2.5 py-0.5 text-[11px] font-medium text-muted"
            >
              #{tag}
            </li>
          ))}
        </ul>
      </div>
    </motion.article>
  );
}
