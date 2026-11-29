"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "../_lib/locales";
import { studioCopy } from "../_lib/studio-copy";
import { studioThemeKey } from "../_lib/studio-theme";

type Theme = "light" | "dark";
const asTheme = (value: string | null | undefined): Theme | null => value === "light" || value === "dark" ? value : null;

export default function ThemeToggle({ locale }: { locale: Locale }) {
  const [theme, setTheme] = useState<Theme | null>(null);
  const preference = useRef<Theme | null>(null);
  const copy = studioCopy[locale];

  function applyTheme(next: Theme) {
    document.documentElement.dataset.studioTheme = next;
    document.documentElement.style.colorScheme = next;
    setTheme(next);
  }

  useEffect(() => {
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    try { preference.current = asTheme(localStorage.getItem(studioThemeKey)); } catch {}
    applyTheme(preference.current ?? (system.matches ? "dark" : "light"));

    const followSystem = () => {
      if (!preference.current) applyTheme(system.matches ? "dark" : "light");
    };
    const syncPreference = (event: StorageEvent) => {
      if (event.key !== studioThemeKey && event.key !== null) return;
      preference.current = asTheme(event.newValue);
      applyTheme(preference.current ?? (system.matches ? "dark" : "light"));
    };

    system.addEventListener("change", followSystem);
    window.addEventListener("storage", syncPreference);
    return () => {
      system.removeEventListener("change", followSystem);
      window.removeEventListener("storage", syncPreference);
    };
  }, []);

  function toggleTheme() {
    const next = document.documentElement.dataset.studioTheme === "dark" ? "light" : "dark";
    preference.current = next;
    applyTheme(next);
    try { localStorage.setItem(studioThemeKey, next); } catch {}
  }

  const label = theme === null ? copy.themeToggle : theme === "dark" ? copy.lightTheme : copy.darkTheme;

  return (
    <button className="studio-theme-toggle" type="button" onClick={toggleTheme} aria-label={label} title={label}>
      <svg className="studio-theme-moon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20.8 13.2A8.8 8.8 0 0 1 10.8 3.2 9 9 0 1 0 20.8 13.2Z" />
      </svg>
      <svg className="studio-theme-sun" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  );
}
