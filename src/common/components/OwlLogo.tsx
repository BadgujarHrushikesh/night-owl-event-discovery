"use client";

import { motion, useReducedMotion } from "framer-motion";
import { APP_META } from "@/common/constants";
import { cn } from "@/common/helpers";

export interface OwlLogoProps {
  size?: number;
  className?: string;
}

/**
 * Original animated SVG Night Owl emblem with subtle amber eye-blink and hover tilt,
 * respecting `prefers-reduced-motion`.
 */
export function OwlLogo({ size = 40, className }: OwlLogoProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.span
      className={cn("inline-flex shrink-0 items-center justify-center", className)}
      whileHover={prefersReducedMotion ? undefined : { rotate: -4, scale: 1.05 }}
      transition={{ type: "spring", stiffness: 360, damping: 20 }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        role="img"
        aria-label={`${APP_META.NAME} logo`}
      >
        <defs>
          <linearGradient id="owlBodyGrad" x1="12" y1="8" x2="52" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8b7cf6" />
            <stop offset="100%" stopColor="#4c3eb8" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="30" fill="#1d1b45" stroke="#8b7cf6" strokeOpacity="0.45" strokeWidth="2" />
        {/* Crescent moon accent */}
        <path
          d="M49 12.5a6.5 6.5 0 1 0 6 8.9 5.3 5.3 0 0 1-6-8.9Z"
          fill="#ffbe3d"
        />
        {/* Owl ear tufts */}
        <path
          d="M19 23L14 14l11 4.5M45 23l5-9-11 4.5"
          fill="#6756e8"
          stroke="#c9c1ff"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Owl body */}
        <path
          d="M17 30c0-8.5 6.7-14.5 15-14.5S47 21.5 47 30v9c0 8.5-6.7 15-15 15s-15-6.5-15-15v-9Z"
          fill="url(#owlBodyGrad)"
          stroke="#c9c1ff"
          strokeWidth="1.8"
        />
        {/* Chest feathers */}
        <path
          d="M25 40c2.2 2.2 4.5 3.2 7 3.2s4.8-1 7-3.2"
          stroke="#c9c1ff"
          strokeOpacity="0.7"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Eyes */}
        <circle cx="25.5" cy="29" r="6" fill="#12102e" stroke="#ffbe3d" strokeWidth="1.8" />
        <circle cx="38.5" cy="29" r="6" fill="#12102e" stroke="#ffbe3d" strokeWidth="1.8" />
        <motion.g
          animate={
            prefersReducedMotion
              ? undefined
              : { scaleY: [1, 1, 0.15, 1, 1] }
          }
          transition={
            prefersReducedMotion
              ? undefined
              : {
                  repeat: Infinity,
                  duration: 4.5,
                  times: [0, 0.88, 0.92, 0.96, 1],
                  ease: "easeInOut",
                }
          }
          style={{ transformOrigin: "32px 29px" }}
        >
          <circle cx="25.5" cy="29" r="2.4" fill="#ffbe3d" />
          <circle cx="38.5" cy="29" r="2.4" fill="#ffbe3d" />
        </motion.g>
        {/* Beak */}
        <path d="M29.5 33.5L32 37.5l2.5-4h-5Z" fill="#ffbe3d" />
      </svg>
    </motion.span>
  );
}
