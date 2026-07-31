import { createContext, useContext, useEffect, type ReactNode } from "react";

/**
 * Kode theme warna bawaan ui-kit — sinkron dengan blok [data-theme="..."]
 * yang di-generate di theme-palette.css (scripts/generate-theme-palette.cjs).
 */
export const COLOR_THEMES = ["default", "midnight", "greenly"] as const;
export type ColorTheme = (typeof COLOR_THEMES)[number];

/**
 * Terapkan kode theme ke <html> — "default" menghapus attribute sehingga
 * kembali ke palet :root. Bisa dipanggil langsung tanpa provider (mis. di
 * entry point non-React) bila theme ditentukan statis dari kodingan.
 */
export const applyColorTheme = (theme: ColorTheme) => {
  if (theme === "default") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
};

type ThemeContextValue = {
  colorTheme: ColorTheme;
};

const ThemeContext = createContext<ThemeContextValue>({ colorTheme: "default" });

export type ThemeProviderProps = {
  /**
   * Kode theme warna aplikasi, ditentukan dari kodingan consumer app
   * (mis. MagangHub set "midnight"). Default: "default".
   */
  colorTheme?: ColorTheme;
  children: ReactNode;
};

/**
 * Provider global theme warna berbasis attribute data-theme di <html>.
 * Bekerja independen dari useThemeMode (light/dark) — keduanya bisa
 * dikombinasikan: [data-theme] menentukan palet brand, class `dark`
 * menentukan mode terang/gelap.
 *
 * Pasang sekali di App.tsx consumer app:
 *   <ThemeProvider colorTheme="midnight">...</ThemeProvider>
 */
export function ThemeProvider({ colorTheme = "default", children }: ThemeProviderProps) {
  useEffect(() => {
    applyColorTheme(colorTheme);
  }, [colorTheme]);

  return <ThemeContext.Provider value={{ colorTheme }}>{children}</ThemeContext.Provider>;
}

/** Baca kode theme warna aktif dari ThemeProvider terdekat. */
export const useColorTheme = () => useContext(ThemeContext);
