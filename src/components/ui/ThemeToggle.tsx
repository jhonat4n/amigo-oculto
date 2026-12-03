"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "dark" | "light";
const ONE_YEAR = 60 * 60 * 24 * 365;

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const cookieTheme = document.cookie.split("; ").find((cookie) => cookie.startsWith("theme="))?.split("=")[1];
    const initialTheme: Theme = document.documentElement.dataset.theme === "light" || cookieTheme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = initialTheme;
    setTheme(initialTheme);
  }, []);

  function toggleTheme() {
    const nextTheme: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    document.cookie = `theme=${nextTheme}; Max-Age=${ONE_YEAR}; Path=/; SameSite=Lax`;
    setTheme(nextTheme);
  }

  const nextLabel = theme === "dark" ? "claro" : "escuro";
  return (
    <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={`Alternar para tema ${nextLabel}`} aria-pressed={theme === "light"} title={`Alternar para tema ${nextLabel}`}>
      {theme === "dark" ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
      <span className="theme-toggle-label">{theme === "dark" ? "Claro" : "Escuro"}</span>
    </button>
  );
}
