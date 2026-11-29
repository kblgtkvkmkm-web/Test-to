import { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";

const ThemeContext = createContext(null);

function resolveAutoIsLight() {
  if (typeof window !== "undefined" && window.matchMedia) {
    return window.matchMedia("(prefers-color-scheme: light)").matches;
  }
  const hour = new Date().getHours();
  return hour >= 7 && hour < 19;
}

export function ThemeProvider({ children }) {
  const [themeMode, setThemeModeState] = useState(() => {
    const savedMode = localStorage.getItem("theme_mode");
    if (savedMode === "light" || savedMode === "dark" || savedMode === "auto") {
      return savedMode;
    }
    const saved = localStorage.getItem("theme");
    return saved === "light" ? "light" : "dark";
  });

  const [autoIsLight, setAutoIsLight] = useState(() => resolveAutoIsLight());

  useEffect(() => {
    if (themeMode !== "auto" || typeof window === "undefined" || !window.matchMedia) return;
    const mql = window.matchMedia("(prefers-color-scheme: light)");
    setAutoIsLight(mql.matches);
    const onChange = (e) => setAutoIsLight(e.matches);
    mql.addEventListener?.("change", onChange);
    return () => mql.removeEventListener?.("change", onChange);
  }, [themeMode]);

  const isLightTheme = themeMode === "auto" ? autoIsLight : themeMode === "light";

  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    const addCls = isLightTheme ? "light-theme" : "dark-theme";
    const remCls = isLightTheme ? "dark-theme" : "light-theme";

    root.classList.remove(remCls);
    root.classList.add(addCls);
    if (body) {
      body.classList.remove(remCls);
      body.classList.add(addCls);
    }
    localStorage.setItem("theme", isLightTheme ? "light" : "dark");
    localStorage.setItem("theme_mode", themeMode);
  }, [isLightTheme, themeMode]);

  const toggleTheme = useCallback(() => {
    setThemeModeState((prev) => {
      const currentlyLight = prev === "auto" ? resolveAutoIsLight() : prev === "light";
      return currentlyLight ? "dark" : "light";
    });
  }, []);

  const setTheme = useCallback((isLight) => {
    setThemeModeState(isLight ? "light" : "dark");
  }, []);

  const setThemeMode = useCallback((mode) => {
    if (mode === "light" || mode === "dark" || mode === "auto") {
      setThemeModeState(mode);
    }
  }, []);

  const value = useMemo(
    () => ({
      isLightTheme,
      themeMode,
      toggleTheme,
      setTheme,
      setThemeMode,
    }),
    [isLightTheme, themeMode, toggleTheme, setTheme, setThemeMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
};
