"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { MotionConfig } from "framer-motion";

/**
 * Shared global UI state contract connecting top-level layout controls
 * (Header, Hero, Saved Drawer) across async `<Suspense>` boundaries.
 */
export interface AppUIContextValue {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  isSavedDrawerOpen: boolean;
  openSavedDrawer: () => void;
  closeSavedDrawer: () => void;
  savedCount: number;
  setSavedCount: (count: number) => void;
}

const AppUIContext = createContext<AppUIContextValue | null>(null);

export interface AppUIProviderProps {
  children: ReactNode;
}

/**
 * Global utility provider supplying shared UI state and Framer Motion
 * `reducedMotion="user"` configuration without coupling to any page layout markup.
 */
export function AppUIProvider({ children }: AppUIProviderProps) {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isSavedDrawerOpen, setIsSavedDrawerOpen] = useState<boolean>(false);
  const [savedCount, setSavedCount] = useState<number>(0);

  const openSavedDrawer = useCallback(() => setIsSavedDrawerOpen(true), []);
  const closeSavedDrawer = useCallback(() => setIsSavedDrawerOpen(false), []);

  return (
    <MotionConfig reducedMotion="user">
      <AppUIContext.Provider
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
      </AppUIContext.Provider>
    </MotionConfig>
  );
}

/**
 * Hook to access global UI state (search, saved count, and drawer open/close controls).
 */
export function useAppUI(): AppUIContextValue {
  const context = useContext(AppUIContext);
  if (!context) {
    throw new Error("useAppUI must be used within an AppUIProvider.");
  }
  return context;
}
