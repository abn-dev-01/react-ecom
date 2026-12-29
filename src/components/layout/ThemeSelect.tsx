"use client";

import { usePreferences } from "@/components/providers/PreferencesProvider";
import type { Theme } from "@/lib/preferences";

export function ThemeSelect() {
  const { preferences, updatePreferences } = usePreferences();

  return (
    <select
      aria-label="Theme"
      value={preferences.theme}
      onChange={(event) => updatePreferences({ theme: event.target.value as Theme })}
      className="h-8 rounded-md border border-control bg-surface px-2 text-sm"
    >
      <option value="system">System</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  );
}
