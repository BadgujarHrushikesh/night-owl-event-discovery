"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { MotionConfig } from "framer-motion";
import { DASHBOARD_HEADER_COPY } from "@/app/dashboard/constants";
import { Footer, Header } from "@/common/components";
import { LANDMARK_IDS } from "@/common/constants";

export interface DashboardUIContextValue {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  isSavedDrawerOpen: boolean;
  openSavedDrawer: () => void;
  closeSavedDrawer: () => void;
  savedCount: number;
  setSavedCount: (count: number) => void;
}

const DashboardUIContext = createContext<DashboardUIContextValue | null>(null);

export interface DashboardUIProviderProps {
  children: ReactNode;
}

/**
 * Provides shared Header/Hero/Grid UI state across the `<Suspense>` boundary
 * so the Header and Hero render immediately in the static shell without waiting for data.
 */
export function DashboardUIProvider({ children }: DashboardUIProviderProps) {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isSavedDrawerOpen, setIsSavedDrawerOpen] = useState<boolean>(false);
  const [savedCount, setSavedCount] = useState<number>(0);

  const openSavedDrawer = useCallback(() => setIsSavedDrawerOpen(true), []);
  const closeSavedDrawer = useCallback(() => setIsSavedDrawerOpen(false), []);

  return (
    <MotionConfig reducedMotion="user">
      <DashboardUIContext.Provider
        value={{
          searchQuery,
          setSearchQuery,
          isSavedDrawerOpen,
          openSavedDrawer,
          closeSavedDrawer,
          savedCount,
          setSavedCount,
        }}
      >
        {children}
      </DashboardUIContext.Provider>
    </MotionConfig>
  );
}

export function useDashboardUI(): DashboardUIContextValue {
  const context = useContext(DashboardUIContext);
  if (!context) {
    throw new Error("useDashboardUI must be used within a DashboardUIProvider.");
  }
  return context;
}

export interface DashboardChromeProps {
  hero: ReactNode;
  children: ReactNode;
}

/**
 * Page-level chrome composing Header, Hero, main content landmark, and Footer.
 */
export function DashboardChrome({ hero, children }: DashboardChromeProps) {
  const { searchQuery, setSearchQuery, savedCount, openSavedDrawer } =
    useDashboardUI();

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
