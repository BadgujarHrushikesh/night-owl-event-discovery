"use client";

import type { ReactNode } from "react";
import { DASHBOARD_HEADER_COPY } from "@/app/dashboard/constants";
import { Footer, Header } from "@/common/components";
import { LANDMARK_IDS } from "@/common/constants";
import { useAppUI } from "@/common/providers";

export interface DashboardShellProps {
  hero: ReactNode;
  children: ReactNode;
}

/**
 * Pure dashboard layout shell composing Header, Hero, main content landmark, and Footer
 * using global UI state from `useAppUI()`.
 */
export function DashboardShell({ hero, children }: DashboardShellProps) {
  const { searchQuery, setSearchQuery, savedCount, openSavedDrawer } =
    useAppUI();

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder={DASHBOARD_HEADER_COPY.SEARCH_PLACEHOLDER}
        savedCount={savedCount}
        savedLabel={DASHBOARD_HEADER_COPY.SAVED_BUTTON_LABEL}
        onOpenSaved={openSavedDrawer}
      />

      <main id={LANDMARK_IDS.MAIN_CONTENT} className="flex-1">
        {hero}
        <section
          id={LANDMARK_IDS.EVENTS_DISCOVERY}
          aria-label="Event discovery feed"
          className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
        >
          {children}
        </section>
      </main>

      <Footer />
    </div>
  );
}
