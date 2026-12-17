"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { A11Y_LABELS, THEME_CONFIG } from "@/common/constants";
import { cn, readStorageString, writeStorageString } from "@/common/helpers";
import { Button } from "./Button";

export type AppTheme = typeof THEME_CONFIG.DARK | typeof THEME_CONFIG.LIGHT;

export interface ThemeToggleProps {
  className?: string;
}

function getDocumentTheme(): AppTheme {
  if (typeof document === "undefined") {
    return THEME_CONFIG.DARK;
  }
  const attr = document.documentElement.getAttribute(THEME_CONFIG.ATTRIBUTE);
  return attr === THEME_CONFIG.LIGHT ? THEME_CONFIG.LIGHT : THEME_CONFIG.DARK;
}

function applyThemeToDocument(nextTheme: AppTheme): void {
  if (typeof document === "undefined") {
    return;
  }
  document.documentElement.setAttribute(THEME_CONFIG.ATTRIBUTE, nextTheme);
  document.documentElement.style.colorScheme = nextTheme;
}

/**
 * Accessible dark/light theme toggle syncing `data-theme`, `localStorage`, and cross-tab events.
 * Uses CSS attribute selectors for the SVG icons so SSR never flashes or mismatches hydration,
 * paired with a Framer Motion rotation transition when toggled.
 */
export function ThemeToggle({ className }: ThemeToggleProps) {
  const [theme, setTheme] = useState<AppTheme>(THEME_CONFIG.DARK);
  const [toggleCount, setToggleCount] = useState<number>(0);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const syncFromDom = (): void => {
      setTheme(getDocumentTheme());
    };
    syncFromDom();

    const handleStorage = (event: StorageEvent): void => {
      if (event.key !== THEME_CONFIG.STORAGE_KEY) {
        return;
      }
      const stored = readStorageString(THEME_CONFIG.STORAGE_KEY);
      const next: AppTheme =
        stored === THEME_CONFIG.LIGHT ? THEME_CONFIG.LIGHT : THEME_CONFIG.DARK;
      applyThemeToDocument(next);
      setTheme(next);
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const handleToggle = (): void => {
    const current = getDocumentTheme();
    const nextTheme: AppTheme =
      current === THEME_CONFIG.DARK ? THEME_CONFIG.LIGHT : THEME_CONFIG.DARK;
    applyThemeToDocument(nextTheme);
    writeStorageString(THEME_CONFIG.STORAGE_KEY, nextTheme);
    setTheme(nextTheme);
    setToggleCount((count) => count + 1);
  };

  const label =
    theme === THEME_CONFIG.DARK
      ? A11Y_LABELS.THEME_TOGGLE_TO_LIGHT
      : A11Y_LABELS.THEME_TOGGLE_TO_DARK;

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={handleToggle}
      aria-label={label}
      aria-pressed={theme === THEME_CONFIG.LIGHT}
      title={label}
      className={cn("relative shrink-0 overflow-hidden", className)}
    >
      <motion.span
        key={toggleCount}
        initial={
          prefersReducedMotion || toggleCount === 0
            ? false
            : { rotate: -90, scale: 0.65, opacity: 0.4 }
        }
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 360, damping: 22 }}
        className="inline-flex items-center justify-center"
      >
        {/* Sun icon shown in dark theme (clicking switches to light) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="hidden h-5 w-5 text-amber [html[data-theme='dark']_&]:block"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
        {/* Moon icon shown in light theme (clicking switches to dark) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="hidden h-5 w-5 text-accent [html[data-theme='light']_&]:block"
        >
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
      </motion.span>
    </Button>
  );
}
