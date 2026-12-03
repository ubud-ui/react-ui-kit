import { useCallback, useEffect, useRef, useState } from "react";
import { GOOGLE_BASE_CENTER } from "./constants";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare global {
  interface Window {
    google?: any;
    /** Called by Google when the Maps JS API loads but cannot be used (invalid key, unauthorized domain, billing not enabled) */
    gm_authFailure?: () => void;
  }
}

/**
 * Module-level pub/sub for Google's auth failure callback. Assigned at bundle
 * evaluation time — as early as possible, before the Maps script can load.
 *
 * PENTING: `gm_authFailure` hanya dipanggil Google SATU KALI per pemuatan
 * script. Tanpa latch level modul, instance yang mount setelah kegagalan
 * (wizard prev/next, dialog dibuka ulang) tidak akan pernah tahu Maps sudah
 * mati: script-nya sudah ter-cache sehingga `isLoaded` langsung true, peta
 * Google dibuat ulang, lalu tampil blank selamanya tanpa fallback ke OSM.
 *
 * Latch-nya di-key berdasarkan API key yang benar-benar dipakai script di DOM
 * (bukan sekadar prop `apiKey`): satu halaman hanya bisa punya satu instance
 * Maps JS API, jadi kegagalan harus dicatat untuk key yang sedang aktif — dan
 * tidak boleh menular ke key lain yang belum pernah dicoba.
 */
const failureByApiKey = new Map<string, string>();
const authFailureListeners = new Set<() => void>();

const AUTH_FAILURE_MESSAGE = "Google Maps API authentication failed (invalid API key or billing not enabled)";

/** Key dari script Maps yang benar-benar terpasang di halaman ini. */
function apiKeyOfLoadedScript(): string | null {
  if (typeof document === "undefined") return null;
  const src = document.querySelector('script[src*="maps.googleapis.com"]')?.getAttribute("src") ?? "";
  const match = /[?&]key=([^&]+)/.exec(src);
  return match ? decodeURIComponent(match[1]) : null;
}

function publishAuthFailure(message: string, fallbackKey?: string) {
  const key = apiKeyOfLoadedScript() ?? fallbackKey;
  if (!key) return;
  failureByApiKey.set(key, message);
  authFailureListeners.forEach((listener) => listener());
}

if (typeof window !== "undefined") {
  window.gm_authFailure = () => publishAuthFailure(AUTH_FAILURE_MESSAGE);
}

/** Kegagalan yang berlaku untuk key ini: key script aktif dulu, baru key prop. */
function failureForApiKey(apiKey?: string): string | null {
  const scriptKey = apiKeyOfLoadedScript();
  if (scriptKey && failureByApiKey.has(scriptKey)) return failureByApiKey.get(scriptKey) ?? null;
  if (apiKey && failureByApiKey.has(apiKey)) return failureByApiKey.get(apiKey) ?? null;
  return null;
}

export function useGoogleMapsLoader(apiKey?: string) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<Error | null>(() => {
    const cached = failureForApiKey(apiKey);
    return cached ? new Error(cached) : null;
  });
  const resolveRef = useRef<(() => void) | null>(null);
  // apiKey dikosongkan → jangan pernah sentuh state: komponen sudah pindah ke
  // mode OSM dan flagged error palsu akan menutupi peta yang sebenarnya sehat.
  const hasApiKey = Boolean(apiKey && apiKey.trim());

  const reportAuthFailure = useCallback(
    (message: string = AUTH_FAILURE_MESSAGE) => {
      publishAuthFailure(message, apiKey);
      setLoadError(new Error(message));
      setIsLoaded(false);
    },
    [apiKey],
  );

  // The script can load successfully yet still be unusable (e.g. billing not
  // enabled). Google reports this via the global gm_authFailure callback.
  // Hanya relevan bila key diisi — tanpa key kita tidak pernah memuat Maps.
  useEffect(() => {
    if (!hasApiKey) return;

    const applyKnownFailure = () => {
      const known = failureForApiKey(apiKey);
      if (known) {
        setLoadError(new Error(known));
        setIsLoaded(false);
      }
    };

    // Kegagalan yang terjadi sebelum instance ini mount (instance lain, atau
    // kunjungan sebelumnya di sesi yang sama) tetap harus langsung diketahui.
    applyKnownFailure();

    authFailureListeners.add(applyKnownFailure);
    return () => {
      authFailureListeners.delete(applyKnownFailure);
    };
  }, [hasApiKey, apiKey]);

  // Belt & braces: auth failure can happen before we subscribe (script cached
  // from a previous visit / HMR). Probe a geocode request after load and treat
  // a denied status as a fatal Maps error too.
  useEffect(() => {
    if (!isLoaded || loadError || !window.google?.maps?.Geocoder) return;

    let cancelled = false;
    try {
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ location: GOOGLE_BASE_CENTER }, (_results: any, status: string) => {
        if (cancelled) return;
        if (status === "REQUEST_DENIED" || status === "OVER_QUERY_LIMIT") {
          reportAuthFailure(`Google Maps menolak permintaan (${status}: billing belum aktif atau kuota habis)`);
        }
      });
    } catch {
      // Probe construction failed — map init try/catch covers hard failures
    }

    return () => {
      cancelled = true;
    };
  }, [isLoaded, loadError, reportAuthFailure]);

  const loadScript = useCallback(() => {
    if (!hasApiKey) return Promise.resolve();

    // Already loaded
    if (window.google?.maps) {
      setIsLoaded(true);
      return Promise.resolve();
    }

    // Script already in DOM — wait for it
    const existingScript = document.querySelector('script[src*="maps.googleapis.com"]') as HTMLScriptElement | null;

    if (existingScript) {
      return new Promise<void>((resolve) => {
        resolveRef.current = resolve;
        const interval = setInterval(() => {
          if (window.google?.maps) {
            clearInterval(interval);
            setIsLoaded(true);
            resolve();
          }
        }, 100);
      });
    }

    // Load fresh script
    return new Promise<void>((resolve, reject) => {
      resolveRef.current = resolve;
      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onload = () => {
        setIsLoaded(true);
        resolve();
      };
      script.onerror = () => {
        const err = new Error("Failed to load Google Maps API");
        setLoadError(err);
        reject(err);
      };
      document.head.appendChild(script);
    });
  }, [apiKey, hasApiKey]);

  useEffect(() => {
    if (!hasApiKey) return;
    loadScript();
  }, [hasApiKey, loadScript]);

  return { isLoaded, loadError };
}
