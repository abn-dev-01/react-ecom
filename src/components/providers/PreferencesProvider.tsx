"use client";

import { createContext, ReactNode, useContext, useEffect, useMemo } from "react";
import { usePersistentState } from "@/lib/hooks/usePersistentState";
import {
  DEFAULT_PREFERENCES,
  Preferences,
  PREFERENCES_STORAGE_KEY,
  preferencesSchema,
  Theme,
} from "@/lib/preferences";

interface PreferencesContextValue {
  preferences: Preferences;
  updatePreferences: (changes: Partial<Preferences>) => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function applyTheme(theme: Theme) {
  if (theme === "system") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
}

/** The user's own settings, shared by every page and kept in this browser. */
export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, update] = usePersistentState(
    PREFERENCES_STORAGE_KEY,
    preferencesSchema,
    DEFAULT_PREFERENCES
  );

  // Also covers a change made in another tab.
  useEffect(() => applyTheme(preferences.theme), [preferences.theme]);

  const value = useMemo(
    () => ({
      preferences,
      updatePreferences: (changes: Partial<Preferences>) =>
        update((prev) => ({ ...prev, ...changes })),
    }),
    [preferences, update]
  );

  return <PreferencesContext value={value}>{children}</PreferencesContext>;
}

export function usePreferences() {
  const value = useContext(PreferencesContext);
  if (!value) {
    throw new Error("usePreferences must be used inside <PreferencesProvider>");
  }
  return value;
}
