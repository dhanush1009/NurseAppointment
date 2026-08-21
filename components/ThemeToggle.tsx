"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark";

interface ThemeToggleProps {
  variant?: "pill" | "icon" | "compact";
  showLabel?: boolean;
  className?: string;
}

export default function ThemeToggle({
  variant = "pill",
  showLabel = false,
  className = "",
}: ThemeToggleProps) {
  const [theme, setTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem("ssp_theme") as Theme | null;
    const currentTheme: Theme = stored === "dark" ? "dark" : "light";
    setTheme(currentTheme);
    document.documentElement.setAttribute("data-theme", currentTheme);

    const handleThemeChange = (e: CustomEvent<{ theme: Theme }>) => {
      setTheme(e.detail.theme);
    };

    window.addEventListener(
      "ssp-theme-change",
      handleThemeChange as EventListener
    );
    return () => {
      window.removeEventListener(
        "ssp-theme-change",
        handleThemeChange as EventListener
      );
    };
  }, []);

  const toggleTheme = () => {
    const nextTheme: Theme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
    localStorage.setItem("ssp_theme", nextTheme);
    window.dispatchEvent(
      new CustomEvent("ssp-theme-change", { detail: { theme: nextTheme } })
    );
  };

  if (!mounted) {
    return (
      <button
        type="button"
        className={`theme-toggle-btn ${variant} ${className}`}
        aria-label="Toggle light or dark theme"
        disabled
      >
        <span className="theme-icon">☀️</span>
        {showLabel && <span className="theme-toggle-text">Theme</span>}
      </button>
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`theme-toggle-btn ${variant} ${isDark ? "is-dark" : "is-light"} ${className}`}
      aria-label={`Switch to ${isDark ? "Light (White)" : "Dark"} mode`}
      title={`Switch to ${isDark ? "Light (White)" : "Dark"} mode`}
      id="theme-toggle"
    >
      <div className="theme-toggle-track">
        <span className={`theme-icon sun-icon ${!isDark ? "active" : ""}`} aria-hidden="true">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2" />
            <path d="M12 20v2" />
            <path d="m4.93 4.93 1.41 1.41" />
            <path d="m17.66 17.66 1.41 1.41" />
            <path d="M2 12h2" />
            <path d="M20 12h2" />
            <path d="m6.34 17.66-1.41 1.41" />
            <path d="m19.07 4.93-1.41 1.41" />
          </svg>
        </span>
        <span className={`theme-icon moon-icon ${isDark ? "active" : ""}`} aria-hidden="true">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
          </svg>
        </span>
        <span className="theme-toggle-thumb" />
      </div>
      {showLabel && (
        <span className="theme-toggle-text">
          {isDark ? "Dark Mode" : "Light Mode"}
        </span>
      )}
    </button>
  );
}
