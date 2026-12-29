"use client";

import { useEffect } from "react";
import { z } from "zod";
import { usePersistentState } from "@/lib/hooks/usePersistentState";
import { THEME_STORAGE_KEY, Theme, THEMES } from "@/lib/theme";

const themeSchema = z.enum(THEMES);

function applyTheme(theme: Theme) {
  if (theme === "system") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
}

export function ThemeSelect() {
  const [theme, setTheme] = usePersistentState<Theme>(
    THEME_STORAGE_KEY,
    themeSchema,
    "system"
  );

  // Also covers a change made in another tab.
  useEffect(() => applyTheme(theme), [theme]);

  return (
    <select
      aria-label="Theme"
      value={theme}
      onChange={(event) => setTheme(() => event.target.value as Theme)}
      className="h-8 rounded-md border border-control bg-surface px-2 text-sm"
    >
      <option value="system">System</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  );
}
