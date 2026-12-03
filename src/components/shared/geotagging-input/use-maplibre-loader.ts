import { useEffect, useState } from "react";
import { MAPLIBRE_CSS_URL, MAPLIBRE_SCRIPT_URL } from "./constants";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare global {
  interface Window {
    /** Build UMD MapLibre GL JS yang dimuat dari CDN. */
    maplibregl?: any;
  }
}

interface MapLibreLoaderState {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  lib: any | null;
  isLoading: boolean;
  error: Error | null;
}

/**
 * Promise cache level modul: beberapa instance GeotaggingInput di halaman yang
 * sama harus berbagi satu pemuatan script, dan kegagalan tidak di-cache supaya
 * percobaan berikutnya masih bisa retry.
 */
let loadPromise: Promise<any> | null = null;

/** WebGL adalah prasyarat MapLibre — tanpa ini peta mustahil tampil. */
export function isWebglSupported(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function injectStylesheet() {
  if (document.querySelector(`link[href="${MAPLIBRE_CSS_URL}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = MAPLIBRE_CSS_URL;
  document.head.appendChild(link);
}

/** Muat MapLibre GL JS (UMD) dari CDN — dipakai hanya saat mode OSM aktif. */
export function loadMapLibre(): Promise<any> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return Promise.reject(new Error("MapLibre GL JS hanya dapat dimuat di lingkungan browser"));
  }
  if (window.maplibregl) return Promise.resolve(window.maplibregl);
  if (loadPromise) return loadPromise;

  injectStylesheet();

  loadPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = MAPLIBRE_SCRIPT_URL;
    script.async = true;
    script.onload = () => {
      if (window.maplibregl) {
        resolve(window.maplibregl);
      } else {
        loadPromise = null;
        script.remove();
        reject(new Error("MapLibre GL JS termuat tetapi tidak dapat diinisialisasi"));
      }
    };
    script.onerror = () => {
      // Buang cache + node script agar retry berikutnya benar-benar baru.
      loadPromise = null;
      script.remove();
      reject(new Error("Gagal memuat MapLibre GL JS dari CDN"));
    };
    document.head.appendChild(script);
  });

  return loadPromise;
}

export function useMapLibreLoader(enabled: boolean): MapLibreLoaderState {
  const [state, setState] = useState<MapLibreLoaderState>({ lib: null, isLoading: enabled, error: null });

  useEffect(() => {
    if (!enabled) {
      setState({ lib: null, isLoading: false, error: null });
      return;
    }
    if (!isWebglSupported()) {
      setState({
        lib: null,
        isLoading: false,
        error: new Error("Peramban ini tidak mendukung WebGL sehingga peta tidak dapat ditampilkan"),
      });
      return;
    }

    let alive = true;
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    loadMapLibre()
      .then((lib) => alive && setState({ lib, isLoading: false, error: null }))
      .catch((error: unknown) => {
        if (!alive) return;
        setState({ lib: null, isLoading: false, error: error instanceof Error ? error : new Error(String(error)) });
      });

    return () => {
      alive = false;
    };
  }, [enabled]);

  return state;
}
