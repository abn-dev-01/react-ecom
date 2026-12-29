export const THEME_STORAGE_KEY = "theme";

export const THEMES = ["system", "light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

/**
 * Runs in <head> before the first paint. Applying the stored theme from React
 * would be too late: the page would flash in the wrong colors first.
 */
export const themeScript = `try{var t=JSON.parse(localStorage.getItem("${THEME_STORAGE_KEY}"));if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
