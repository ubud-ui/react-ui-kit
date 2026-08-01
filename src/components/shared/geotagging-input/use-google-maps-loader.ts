import { useCallback, useEffect, useRef, useState } from "react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare global {
  interface Window {
    google?: any;
  }
}

export function useGoogleMapsLoader(apiKey: string) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<Error | null>(null);
  const resolveRef = useRef<(() => void) | null>(null);

  const loadScript = useCallback(() => {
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
  }, [apiKey]);

  useEffect(() => {
    loadScript();
  }, [loadScript]);

  return { isLoaded, loadError };
}
