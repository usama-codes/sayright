"use client";

import { useSyncExternalStore } from "react";

export type Theme = "system" | "light" | "dark";

const KEY = "sr-theme";
const EVENT = "sr-theme-change";

/** Runs in <head> before first paint so a saved theme never flashes the wrong colours. */
export const themeInitScript = `try{var t=localStorage.getItem("${KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

function read(): Theme {
  const t = document.documentElement.dataset.theme;
  return t === "light" || t === "dark" ? t : "system";
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}

function apply(theme: Theme) {
  const root = document.documentElement;
  if (theme === "system") delete root.dataset.theme;
  else root.dataset.theme = theme;
  try {
    if (theme === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, theme);
  } catch {
    /* storage blocked: the choice still applies for this page view */
  }
  window.dispatchEvent(new Event(EVENT));
}

const LABELS: Record<Theme, string> = { system: "Auto", light: "Light", dark: "Dark" };

export default function ThemeSwitch() {
  const theme = useSyncExternalStore(subscribe, read, () => "system" as Theme);
  return (
    <div className="theme-switch" role="group" aria-label="Colour theme">
      {(Object.keys(LABELS) as Theme[]).map((t) => (
        <button
          key={t}
          type="button"
          aria-pressed={theme === t}
          title={t === "system" ? "Match your device setting" : `${LABELS[t]} theme`}
          onClick={() => apply(t)}
        >
          {LABELS[t]}
        </button>
      ))}
    </div>
  );
}
