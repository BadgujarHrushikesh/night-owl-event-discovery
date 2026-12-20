"use client";

import { useRef, useState, type PointerEvent, type RefObject } from "react";
import {
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionStyle,
} from "framer-motion";
import { CATEGORY_LABELS, EVENT_CARD_COPY } from "@/app/dashboard/constants";
import { formatPriceInr } from "@/common/helpers";
import type { EventClientModel } from "@/modules/domain/interfaces";
import {
  formatEventSchedule,
  getRelativeDayBadge,
  type FormattedEventSchedule,
} from "./eventPresentationHelper";
import { useIsFinePointer } from "./useIsFinePointer";

const MAX_TILT_DEGREES = 5;

export interface UseEventCardOptions {
  event: EventClientModel;
  isSaved: boolean;
  referenceDate: Date;
}

export interface UseEventCardResult {
  cardRef: RefObject<HTMLElement | null>;
  imgSrc: string;
  imageAlt: string;
  prefersReducedMotion: boolean | null;
  tiltStyle: MotionStyle | undefined;
  schedule: FormattedEventSchedule;
  urgencyBadge: string | null;
  categoryLabel: string;
  formattedPrice: string;
  isFree: boolean;
  saveButtonLabel: string;
  handleImageError: () => void;
  handlePointerMove: (event: PointerEvent<HTMLElement>) => void;
  handlePointerLeave: () => void;
}

/**
 * Encapsulates EventCard presentation formatting, broken-image fallback state,
 * and pointer-only reduced-motion-aware 3D tilt interactions.
 */
export function useEventCard({
  event,
  isSaved,
  referenceDate,
}: UseEventCardOptions): UseEventCardResult {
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
  const imageAlt = hasImageError
    ? EVENT_CARD_COPY.IMAGE_UNAVAILABLE_ALT
    : event.imageAlt;

  const handleImageError = (): void => {
    if (!hasImageError) {
      setHasImageError(true);
      setImgSrc(EVENT_CARD_COPY.FALLBACK_IMAGE);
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
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = (): void => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const tiltStyle: MotionStyle | undefined = enableTilt
    ? { transformPerspective: 900, rotateX, rotateY }
    : undefined;

  return {
    cardRef,
    imgSrc,
    imageAlt,
    prefersReducedMotion,
    tiltStyle,
    schedule,
    urgencyBadge,
    categoryLabel,
    formattedPrice,
    isFree,
    saveButtonLabel,
    handleImageError,
    handlePointerMove,
    handlePointerLeave,
  };
}
