"use client";

import { motion, useReducedMotion } from "framer-motion";
import { EMPTY_STATE_COPY } from "@/app/dashboard/constants";
import { Button } from "@/common/components";

export interface EmptyStateProps {
  onClearFilters: () => void;
}

/**
 * Custom sleepy-owl SVG empty state displayed when filters return zero events.
 */
export function EmptyState({ onClearFilters }: EmptyStateProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="flex flex-col items-center justify-center rounded-3xl border border-border bg-surface/80 px-6 py-14 text-center"
    >
      <svg
        width="160"
        height="136"
        viewBox="0 0 160 136"
        fill="none"
        role="img"
        aria-label="Sleepy night owl illustration"
        className="mb-5"
      >
        <defs>
          <radialGradient id="sleepyGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#8b7cf6" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#12102e" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="80" cy="68" r="64" fill="url(#sleepyGlow)" />
        {/* Crescent moon & floating Zzz */}
        <path
          d="M126 24a12 12 0 1 0 11 16 9.5 9.5 0 0 1-11-16Z"
          fill="#ffbe3d"
        />
        <text
          x="105"
          y="42"
          fill="#c9c1ff"
          fontSize="11"
          fontWeight="700"
          fontFamily="monospace"
        >
          z
        </text>
        <text
          x="114"
          y="33"
          fill="#c9c1ff"
          fontSize="13"
          fontWeight="700"
          fontFamily="monospace"
        >
          Z
        </text>
        {/* Cozy branch */}
        <path
          d="M24 114c36-6 76-6 112 0"
          stroke="#6756e8"
          strokeWidth="5"
          strokeLinecap="round"
        />
        {/* Owl ear tufts */}
        <path
          d="M52 46l-10-15 19 7M108 46l10-15-19 7"
          fill="#4c3eb8"
          stroke="#c9c1ff"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Owl body */}
        <path
          d="M46 64c0-18 15-31 34-31s34 13 34 31v18c0 17-15 29-34 29s-34-12-34-29V64Z"
          fill="#272459"
          stroke="#c9c1ff"
          strokeWidth="2.4"
        />
        {/* Belly patch */}
        <ellipse cx="80" cy="86" rx="19" ry="18" fill="#1d1b45" />
        {/* Closed sleepy eyes */}
        <path
          d="M59 61c3.5 4.5 9.5 4.5 13 0M88 61c3.5 4.5 9.5 4.5 13 0"
          stroke="#ffbe3d"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* Small beak */}
        <path d="M76 68l4 6 4-6h-8Z" fill="#ffbe3d" />
        {/* Talons perched on branch */}
        <path
          d="M66 111v6M71 111v6M89 111v6M94 111v6"
          stroke="#ffbe3d"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>

      <h3 className="font-display text-xl font-bold text-foreground sm:text-2xl">
        {EMPTY_STATE_COPY.TITLE}
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
        {EMPTY_STATE_COPY.DESCRIPTION}
      </p>
      <div className="mt-6">
        <Button variant="amber" size="md" onClick={onClearFilters}>
          {EMPTY_STATE_COPY.ACTION_LABEL}
        </Button>
      </div>
    </motion.div>
  );
}
