import { z } from "zod";

export const THEMES = ["system", "light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

export const preferencesSchema = z.object({
  /** Compared with a task's assignee. Empty until the user sets it. */
  name: z.string().trim().max(60, "Keep the name under 60 characters"),
  theme: z.enum(THEMES),
});

export type Preferences = z.infer<typeof preferencesSchema>;

export const DEFAULT_PREFERENCES: Preferences = { name: "", theme: "system" };

export const PREFERENCES_STORAGE_KEY = "preferences";

/**
 * Runs in <head> before the first paint. Applying the stored theme from React
 * would be too late: the page would flash in the wrong colors first.
 */
export const themeScript = `try{var t=JSON.parse(localStorage.getItem("${PREFERENCES_STORAGE_KEY}")).theme;if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
