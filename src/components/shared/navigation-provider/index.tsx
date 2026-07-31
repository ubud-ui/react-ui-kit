import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import { PropsWithChildren, createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/shadcn";
import { cn } from "@/libs/utils";

/**
 * NavigationProvider — riwayat navigasi global ala browser (back/forward)
 * yang bekerja dengan router apa pun (react-router, Refine, atau tanpa router).
 *
 * Cara kerja: mem-patch history.pushState/replaceState + mendengarkan popstate,
 * lalu menyimpan stack path (pathname + query params) ke sessionStorage sehingga
 * tombol back/forward tetap akurat setelah refresh — termasuk kembali ke halaman
 * list dengan filter query params yang sama.
 */

type NavigationState = {
  entries: string[];
  index: number;
};

export type NavigationContextValue = {
  /** Seluruh riwayat path dalam sesi ini (pathname + search). */
  entries: string[];
  /** Posisi aktif di dalam entries. */
  index: number;
  /** Path aktif sekarang (pathname + search). */
  currentPath: string;
  /** Path halaman sebelumnya (entries[index - 1]), null jika tidak ada. */
  previousPath: string | null;
  canGoBack: boolean;
  canGoForward: boolean;
  back: () => void;
  forward: () => void;
  /** Navigasi SPA via history.pushState (untuk app tanpa router). */
  push: (to: string) => void;
  /** Navigasi SPA via history.replaceState (mis. update filter query params). */
  replace: (to: string) => void;
};

const NavigationContext = createContext<NavigationContextValue | null>(null);

const getCurrentPath = () => {
  if (typeof window === "undefined") return "/";
  return window.location.pathname + window.location.search;
};

const restoreState = (storageKey: string): NavigationState => {
  const path = getCurrentPath();

  if (typeof window !== "undefined") {
    try {
      const raw = sessionStorage.getItem(storageKey);
      if (raw) {
        const stored = JSON.parse(raw) as NavigationState;
        // Refresh di halaman yang sama: pulihkan stack apa adanya sehingga
        // back/forward tetap berfungsi setelah reload.
        if (Array.isArray(stored.entries) && typeof stored.index === "number" && stored.entries[stored.index] === path) {
          return stored;
        }
      }
    } catch {
      // storage rusak/di-block — mulai stack baru
    }
  }

  return { entries: [path], index: 0 };
};

export const NavigationProvider = ({ children, storageKey = "ubud-ui_navigation_history" }: PropsWithChildren<{ storageKey?: string }>) => {
  const [state, setState] = useState<NavigationState>(() => restoreState(storageKey));

  const handleChange = useCallback((type: "PUSH" | "REPLACE" | "POP") => {
    setState((prev) => {
      const path = getCurrentPath();

      if (type === "PUSH") {
        if (prev.entries[prev.index] === path) return prev;
        // Push baru menghapus riwayat forward — persis perilaku browser.
        const entries = [...prev.entries.slice(0, prev.index + 1), path];
        return { entries, index: entries.length - 1 };
      }

      if (type === "REPLACE") {
        if (prev.entries[prev.index] === path) return prev;
        const entries = [...prev.entries];
        entries[prev.index] = path;
        return { entries, index: prev.index };
      }

      // POP (tombol back/forward browser atau history.go)
      if (prev.entries[prev.index] === path) return prev;
      if (prev.entries[prev.index - 1] === path) return { ...prev, index: prev.index - 1 };
      if (prev.entries[prev.index + 1] === path) return { ...prev, index: prev.index + 1 };

      const foundIndex = prev.entries.lastIndexOf(path);
      if (foundIndex !== -1) return { ...prev, index: foundIndex };

      // Path tak dikenal (navigasi eksternal) — perlakukan sebagai push baru.
      const entries = [...prev.entries.slice(0, prev.index + 1), path];
      return { entries, index: entries.length - 1 };
    });
  }, []);

  useEffect(() => {
    const originalPushState = window.history.pushState.bind(window.history);
    const originalReplaceState = window.history.replaceState.bind(window.history);

    window.history.pushState = (...args: Parameters<History["pushState"]>) => {
      originalPushState(...args);
      handleChange("PUSH");
    };
    window.history.replaceState = (...args: Parameters<History["replaceState"]>) => {
      originalReplaceState(...args);
      handleChange("REPLACE");
    };

    const handlePopState = () => handleChange("POP");
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.history.pushState = originalPushState;
      window.history.replaceState = originalReplaceState;
      window.removeEventListener("popstate", handlePopState);
    };
  }, [handleChange]);

  // Persist supaya riwayat selamat dari refresh (sessionStorage = per-tab).
  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // storage penuh/di-block — abaikan
    }
  }, [state, storageKey]);

  const value = useMemo<NavigationContextValue>(() => {
    const canGoBack = state.index > 0;
    const canGoForward = state.index < state.entries.length - 1;

    return {
      entries: state.entries,
      index: state.index,
      currentPath: state.entries[state.index] ?? getCurrentPath(),
      previousPath: canGoBack ? state.entries[state.index - 1] : null,
      canGoBack,
      canGoForward,
      back: () => {
        if (canGoBack) window.history.go(-1);
      },
      forward: () => {
        if (canGoForward) window.history.go(1);
      },
      push: (to: string) => window.history.pushState(null, "", to),
      replace: (to: string) => window.history.replaceState(null, "", to),
    };
  }, [state]);

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
};

export const useNavigationHistory = () => {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error("useNavigationHistory harus dipakai di dalam <NavigationProvider>");
  }
  return context;
};

/** Versi non-throwing untuk komponen yang opsional terhadap provider. */
export const useOptionalNavigation = () => useContext(NavigationContext);

/**
 * Tombol back/forward ala browser chrome untuk top bar aplikasi.
 * Wajib berada di dalam <NavigationProvider>.
 */
export const NavigationButtons = ({ className, iconClassName }: { className?: string; iconClassName?: string }) => {
  const { canGoBack, canGoForward, back, forward } = useNavigationHistory();

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <Button variant="ghost" size="icon" className="size-7" aria-label="Kembali" disabled={!canGoBack} onClick={back}>
        <ChevronLeftIcon className={cn("size-5", iconClassName)} />
      </Button>
      <Button variant="ghost" size="icon" className="size-7" aria-label="Maju" disabled={!canGoForward} onClick={forward}>
        <ChevronRightIcon className={cn("size-5", iconClassName)} />
      </Button>
    </div>
  );
};
