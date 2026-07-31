import { useCallback, useEffect, useState } from "react";

export type ThemeMode = "light" | "dark" | "system";
export type ResolvedThemeMode = "light" | "dark";

export type ThemeModeControl = {
  /** Preferensi user: light, dark, atau system (mengikuti OS). */
  theme: ThemeMode;
  /** Tema efektif setelah "system" di-resolve terhadap preferensi OS. */
  resolvedTheme: ResolvedThemeMode;
  setTheme: (theme: ThemeMode) => void;
};

export type UseThemeModeOptions = {
  /** Key localStorage untuk persist preferensi tema. Default: "ui-theme". */
  storageKey?: string;
  defaultTheme?: ThemeMode;
  /**
   * Nonaktifkan side-effect hook (toggle class `dark` di <html> dan persist
   * localStorage). Berguna saat consumer app sudah punya theme manager sendiri.
   */
  disabled?: boolean;
};

const getSystemTheme = (): ResolvedThemeMode =>
  typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

/**
 * Theme manager ringan berbasis class `dark` di <html> — sesuai preset
 * tailwind ui-kit (darkMode: "class"). Preferensi dipersist ke localStorage
 * dan mode "system" mengikuti perubahan preferensi OS secara live.
 */
export function useThemeMode(options: UseThemeModeOptions = {}): ThemeModeControl {
  const { storageKey = "ui-theme", defaultTheme = "system", disabled = false } = options;

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (disabled || typeof window === "undefined") return defaultTheme;
    const stored = window.localStorage.getItem(storageKey);
    return stored === "light" || stored === "dark" || stored === "system" ? stored : defaultTheme;
  });
  const [systemTheme, setSystemTheme] = useState<ResolvedThemeMode>(getSystemTheme);

  useEffect(() => {
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setSystemTheme(mql.matches ? "dark" : "light");
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  const resolvedTheme: ResolvedThemeMode = theme === "system" ? systemTheme : theme;

  useEffect(() => {
    if (disabled) return;
    document.documentElement.classList.toggle("dark", resolvedTheme === "dark");
  }, [resolvedTheme, disabled]);

  const setTheme = useCallback(
    (value: ThemeMode) => {
      setThemeState(value);
      if (!disabled) window.localStorage.setItem(storageKey, value);
    },
    [storageKey, disabled],
  );

  return { theme, resolvedTheme, setTheme };
}
