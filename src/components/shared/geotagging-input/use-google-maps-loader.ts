import { useCallback, useEffect, useRef, useState } from "react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare global {
  interface Window {
    google?: any;
    /** Called by Google when the Maps JS API loads but cannot be used (invalid API key, unauthorized domain, billing not enabled) */
    gm_authFailure?: () => void;
  }
}

// Module-level pub/sub for Google's auth failure callback. Assigned at bundle
// evaluation time — as early as possible, before the Maps script can load.
const authFailureListeners = new Set<() => void>();
if (typeof window !== "undefined") {
  window.gm_authFailure = () => {
    authFailureListeners.forEach((listener) => listener());
  };
}

export function useGoogleMapsLoader(apiKey?: string) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<Error | null>(null);
  const resolveRef = useRef<(() => void) | null>(null);
  // apiKey dikosongkan → jangan pernah sentuh state: komponen sudah pindah ke
  // mode OSM dan flagged error palsu akan menutupi peta yang sebenarnya sehat.
  const hasApiKey = Boolean(apiKey && apiKey.trim());

  const reportAuthFailure = useCallback(() => {
    setLoadError(new Error("Google Maps API authentication failed (invalid API key or billing not enabled)"));
    setIsLoaded(false);
  }, []);

  // The script can load successfully yet still be unusable (e.g. billing not
  // enabled). Google reports this via the global gm_authFailure callback.
  // Hanya relevan bila key diisi — tanpa key kita tidak pernah memuat Maps.
  useEffect(() => {
    if (!hasApiKey) return;
    authFailureListeners.add(reportAuthFailure);
    return () => {
      authFailureListeners.delete(reportAuthFailure);
    };
  }, [hasApiKey, reportAuthFailure]);

  // Belt & braces: auth failure can happen before we subscribe (script cached
  // from a previous visit / HMR). Probe a geocode request after load and treat
  // a denied status as a fatal Maps error too.
  useEffect(() => {
    if (!isLoaded || loadError || !window.google?.maps?.Geocoder) return;

    let cancelled = false;
    try {
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ location: { lat: -6.2088, lng: 106.8456 } }, (_results: any, status: string) => {
        if (cancelled) return;
        if (status === "REQUEST_DENIED" || status === "OVER_QUERY_LIMIT") {
          reportAuthFailure();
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
    const existingScript = document.querySelector(
      'script[src*="maps.googleapis.com"]',
    ) as HTMLScriptElement | null;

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
