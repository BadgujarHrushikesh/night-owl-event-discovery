"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { DASHBOARD_HERO_COPY } from "@/app/dashboard/constants";
import { Button } from "@/common/components";
import { LANDMARK_IDS } from "@/common/constants";
import { useDashboardUI } from "./DashboardUIContext";

const HERO_STATS = [
  { label: DASHBOARD_HERO_COPY.STAT_EVENTS_LABEL, value: "16+" },
  {
    label: DASHBOARD_HERO_COPY.STAT_CITY_LABEL,
    value: DASHBOARD_HERO_COPY.STAT_CITY_VALUE,
  },
  {
    label: DASHBOARD_HERO_COPY.STAT_HOURS_LABEL,
    value: DASHBOARD_HERO_COPY.STAT_HOURS_VALUE,
  },
] as const;

/**
 * Animated Mumbai night-skyline hero with scroll-triggered SVG depth parallax,
 * single page `<h1>`, and accessible primary/secondary CTAs.
 */
export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { openSavedDrawer, savedCount } = useDashboardUI();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const skylineY = useTransform(scrollYProgress, [0, 1], [0, 26]);
  const moonY = useTransform(scrollYProgress, [0, 1], [0, -20]);
  const glowScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);

  return (
    <section
      ref={heroRef}
      aria-labelledby="hero-heading"
      className="relative overflow-hidden border-b border-border bg-surface/50"
    >
      {/* Ambient midnight glow backdrop with scroll depth */}
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { scale: glowScale }}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-accent/20 blur-3xl" />
        <div className="absolute right-0 top-10 h-72 w-72 rounded-full bg-amber/12 blur-3xl" />
      </motion.div>

      <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-16">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, ease: "easeOut" }}
          className="space-y-6 lg:col-span-7"
        >
          <p className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-surface-elevated/80 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-lavender">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-amber"
            />
            {DASHBOARD_HERO_COPY.EYEBROW}
          </p>

          <h1
            id="hero-heading"
            className="font-display text-4xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-6xl"
          >
            {DASHBOARD_HERO_COPY.TITLE_PREFIX}{" "}
            <span className="bg-gradient-to-r from-accent via-lavender to-amber bg-clip-text text-transparent">
              {DASHBOARD_HERO_COPY.TITLE_ACCENT}
            </span>
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            {DASHBOARD_HERO_COPY.DESCRIPTION}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            {/* Native anchor link ensures smooth explore navigation even with JS disabled */}
            <a
              href={`#${LANDMARK_IDS.EVENTS_DISCOVERY}`}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-amber px-6 py-3 text-sm font-semibold text-amber-ink shadow-sm transition-all hover:brightness-105 active:scale-[0.98]"
            >
              <span>{DASHBOARD_HERO_COPY.PRIMARY_CTA}</span>
              <span aria-hidden="true">↓</span>
            </a>

            <Button
              variant="outline"
              size="lg"
              onClick={openSavedDrawer}
              className="text-sm"
            >
              {DASHBOARD_HERO_COPY.SECONDARY_CTA} ({savedCount})
            </Button>
          </div>

          <dl className="grid grid-cols-3 gap-3 pt-2 sm:max-w-lg">
            {HERO_STATS.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.35,
                  delay: prefersReducedMotion ? 0 : 0.14 + index * 0.06,
                }}
                className="rounded-2xl border border-border bg-surface/80 px-3.5 py-3"
              >
                <dt className="text-[11px] font-medium uppercase tracking-wider text-subtle">
                  {stat.label}
                </dt>
                <dd className="mt-0.5 font-display text-lg font-bold text-foreground sm:text-xl">
                  {stat.value}
                </dd>
              </motion.div>
            ))}
          </dl>
        </motion.div>

        {/* Custom Mumbai Night Skyline SVG illustration with scroll-triggered parallax layers */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.08, ease: "easeOut" }}
          className="lg:col-span-5"
        >
          <div className="relative overflow-hidden rounded-3xl border border-border-strong bg-surface p-3 shadow-xl">
            <svg
              viewBox="0 0 540 360"
              fill="none"
              role="img"
              aria-label="Stylized illustration of the Mumbai night skyline and Bandra-Worli Sea Link under a crescent moon"
              className="h-auto w-full rounded-2xl"
            >
              <defs>
                <linearGradient id="heroSkyGrad" x1="0" y1="0" x2="0" y2="360" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#12102e" />
                  <stop offset="65%" stopColor="#1d1b45" />
                  <stop offset="100%" stopColor="#2c2666" />
                </linearGradient>
                <radialGradient id="moonHalo" cx="420" cy="78" r="95" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#ffbe3d" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#12102e" stopOpacity="0" />
                </radialGradient>
              </defs>

              <rect width="540" height="360" fill="url(#heroSkyGrad)" />
              <rect width="540" height="360" fill="url(#moonHalo)" />

              {/* Parallax layer 1: Moon & twinkling stars */}
              <motion.g style={prefersReducedMotion ? undefined : { y: moonY }}>
                <motion.g
                  animate={prefersReducedMotion ? undefined : { opacity: [0.45, 1, 0.45] }}
                  transition={
                    prefersReducedMotion
                      ? undefined
                      : { repeat: Infinity, duration: 3.6, ease: "easeInOut" }
                  }
                  fill="#c9c1ff"
                >
                  <circle cx="72" cy="54" r="2.2" />
                  <circle cx="152" cy="36" r="1.8" />
                  <circle cx="240" cy="68" r="2.4" />
                  <circle cx="315" cy="42" r="1.8" />
                  <circle cx="494" cy="118" r="2" />
                </motion.g>

                <path
                  d="M428 46a34 34 0 1 0 32 45 27 27 0 0 1-32-45Z"
                  fill="#ffbe3d"
                />
              </motion.g>

              {/* Parallax layer 2: Distant Mumbai skyline towers & Sea Link */}
              <motion.g style={prefersReducedMotion ? undefined : { y: skylineY }}>
                <g fill="#262359">
                  <rect x="26" y="182" width="44" height="108" rx="4" />
                  <rect x="78" y="150" width="52" height="140" rx="4" />
                  <rect x="138" y="198" width="42" height="92" rx="4" />
                  <rect x="330" y="142" width="54" height="148" rx="4" />
                  <rect x="392" y="170" width="46" height="120" rx="4" />
                  <rect x="446" y="188" width="66" height="102" rx="4" />
                </g>

                <g fill="#ffbe3d" opacity="0.72">
                  <rect x="92" y="166" width="6" height="8" rx="1" />
                  <rect x="108" y="166" width="6" height="8" rx="1" />
                  <rect x="92" y="186" width="6" height="8" rx="1" />
                  <rect x="344" y="162" width="6" height="8" rx="1" />
                  <rect x="362" y="162" width="6" height="8" rx="1" />
                  <rect x="344" y="182" width="6" height="8" rx="1" />
                  <rect x="462" y="206" width="8" height="8" rx="1" />
                </g>

                <path
                  d="M235 288L252 104L268 288"
                  stroke="#c9c1ff"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <g stroke="#8b7cf6" strokeOpacity="0.8" strokeWidth="1.6">
                  <line x1="252" y1="120" x2="148" y2="286" />
                  <line x1="252" y1="138" x2="174" y2="286" />
                  <line x1="252" y1="158" x2="202" y2="286" />
                  <line x1="252" y1="120" x2="358" y2="286" />
                  <line x1="252" y1="138" x2="332" y2="286" />
                  <line x1="252" y1="158" x2="304" y2="286" />
                </g>
              </motion.g>

              {/* Foreground Gateway arch silhouette */}
              <path d="M24 290h492v70H24z" fill="#12102e" />
              <path
                d="M420 290v-44h56v44h-14v-22a14 14 0 0 0-28 0v22z"
                fill="#17143b"
                stroke="#8b7cf6"
                strokeOpacity="0.45"
                strokeWidth="1.5"
              />

              {/* Arabian Sea reflections */}
              <line x1="60" y1="312" x2="480" y2="312" stroke="#8b7cf6" strokeOpacity="0.35" strokeWidth="2" />
              <line x1="180" y1="330" x2="340" y2="330" stroke="#ffbe3d" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
              <line x1="380" y1="342" x2="465" y2="342" stroke="#c9c1ff" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
