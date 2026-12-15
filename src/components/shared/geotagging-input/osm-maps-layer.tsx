import { useCallback, useEffect, useRef, useState } from "react";
import { Input } from "@/components/shadcn";
import { Spinner } from "../spinner";
import { DEFAULT_OSM_STYLE, INDONESIA_BOUNDS, OPENFREEMAP_STYLE_BASE_URL, OSM_LOAD_TIMEOUT_MS } from "./constants";
import { reverseGeocode, searchPlaces, type PlaceSuggestion } from "./photon-geocoder";
import { useMapLibreLoader } from "./use-maplibre-loader";
import type { GeotaggingLayerProps } from "./types";

interface OsmMapsLayerProps extends GeotaggingLayerProps {
  /** Nama style OpenFreeMap (liberty/positron/fiord). */
  osmStyle?: typeof DEFAULT_OSM_STYLE;
  /** URL style MapLibre penuh — menang atas `osmStyle`. */
  osmStyleUrl?: string;
}

/**
 * Layer peta gratis berbasis OSM: MapLibre GL JS + style vektor OpenFreeMap
 * (tanpa API key, bebas pakai komersial) dengan geocoder Photon. Diadaptasi
 * dari free-mode provider di aplikasi bondulu. Engine-nya dimuat dari CDN hanya
 * saat layer ini dipakai, jadi tidak menambah bundle konsumen yang cuma memakai
 * Google Maps.
 *
 * Kegagalan apa pun (WebGL mati, script CDN gagal, style tidak kunjung termuat)
 * dilaporkan lewat `onUnavailable` supaya induk bisa jatuh ke input manual.
 */

/** Pin teardrop SVG (dibangun via DOM API, bukan innerHTML, agar aman). */
function pinElement(draggable: boolean): HTMLElement {
  const el = document.createElement("div");
  el.style.width = "32px";
  el.style.height = "32px";
  el.style.cursor = draggable ? "grab" : "default";
  // currentColor → ikut warna primary tema. `--primary` di ui-kit ini sudah
  // berupa warna penuh (var(--primary-500), mis. #1db0dd), jadi JANGAN dibungkus
  // hsl(): hsl(#1db0dd) tidak valid sehingga deklarasi dibuang dan pin jadi
  // ikut warna teks induk (putih di dalam card) alias hilang dari peta.
  el.style.color = "var(--primary, #1db0dd)";

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", "32");
  svg.setAttribute("height", "32");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "currentColor");
  svg.setAttribute("stroke", "white");
  svg.setAttribute("stroke-width", "1.6");
  svg.style.filter = "drop-shadow(0 2px 3px rgba(0,0,0,.35))";

  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0Z");
  const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  dot.setAttribute("cx", "12");
  dot.setAttribute("cy", "10");
  dot.setAttribute("r", "3");
  dot.setAttribute("fill", "white");
  dot.setAttribute("stroke", "none");

  svg.appendChild(path);
  svg.appendChild(dot);
  el.appendChild(svg);
  return el;
}

export function OsmMapsLayer({
  value,
  onChange,
  onAddressChange,
  disabled,
  mapHeight,
  placeholder,
  defaultZoom,
  defaultCenter,
  onUnavailable,
  osmStyle = DEFAULT_OSM_STYLE,
  osmStyleUrl,
}: OsmMapsLayerProps) {
  const { lib, isLoading, error: loaderError } = useMapLibreLoader(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const reverseAbortRef = useRef<AbortController | null>(null);
  const searchAbortRef = useRef<AbortController | null>(null);
  // Set saat query diisi programatis (memilih saran) supaya debounce melewati
  // perubahan itu dan dropdown tetap tertutup.
  const skipSearchRef = useRef(false);

  /**
   * Callback & default view disimpan di ref: konsumen sering mengirim arrow
   * function inline, dan bila identitasnya masuk deps efek inisialisasi peta,
   * peta akan dihancurkan + dibuat ulang setiap render induk.
   */
  const latestRef = useRef({ onChange, onAddressChange, onUnavailable, defaultCenter });
  useEffect(() => {
    latestRef.current = { onChange, onAddressChange, onUnavailable, defaultCenter };
  });

  const [isStyleLoaded, setIsStyleLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PlaceSuggestion[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const styleUrl = osmStyleUrl || `${OPENFREEMAP_STYLE_BASE_URL}/${osmStyle}`;

  const emitChange = useCallback((lat: number, lng: number) => {
    latestRef.current.onChange?.({ latitude: lat, longitude: lng });
  }, []);

  const runReverseGeocode = useCallback((lat: number, lng: number) => {
    const { onAddressChange: handleAddress } = latestRef.current;
    if (!handleAddress) return;
    reverseAbortRef.current?.abort();
    const controller = new AbortController();
    reverseAbortRef.current = controller;
    reverseGeocode({ latitude: lat, longitude: lng }, controller.signal).then((label) => {
      if (!controller.signal.aborted && label) handleAddress(label);
    });
  }, []);

  // Script CDN / WebGL gagal → langsung minta induk fallback.
  useEffect(() => {
    if (loaderError) latestRef.current.onUnavailable?.(loaderError);
  }, [loaderError]);

  // =========================================================
  // INIT MAP
  // =========================================================
  useEffect(() => {
    if (!lib || !containerRef.current || mapRef.current) return;

    const { defaultCenter: centerFallback } = latestRef.current;
    const hasValue = value?.latitude != null && value?.longitude != null;
    const center = hasValue ? { lat: value!.latitude as number, lng: value!.longitude as number } : centerFallback;

    let map: any;
    try {
      map = new lib.Map({
        container: containerRef.current,
        style: styleUrl,
        center: [center.lng, center.lat],
        zoom: hasValue ? Math.max(defaultZoom, 15) : defaultZoom,
        // [[west, south], [east, north]] — viewport tidak pernah keluar Indonesia.
        maxBounds: [
          [INDONESIA_BOUNDS.west, INDONESIA_BOUNDS.south],
          [INDONESIA_BOUNDS.east, INDONESIA_BOUNDS.north],
        ],
        maxBoundsViscosity: 0.8,
        dragRotate: false,
        pitchWithRotate: false,
        // Atribusi wajib (lisensi OSM/OpenFreeMap); compact agar tidak menutupi
        // peta tapi tetap bisa dibuka lewat ikon "i".
        attributionControl: { compact: true },
      });
    } catch {
      latestRef.current.onUnavailable?.(new Error("MapLibre GL gagal membuat peta"));
      return;
    }

    mapRef.current = map;

    let loaded = false;
    let failed = false;
    let marker: any = null;
    let observer: ResizeObserver | null = null;
    let timeoutId = 0;

    const ensureMarker = (lat: number, lng: number) => {
      if (marker) {
        marker.setLngLat([lng, lat]);
        return;
      }
      marker = new lib.Marker({ element: pinElement(!disabled), draggable: !disabled, anchor: "bottom" }).setLngLat([lng, lat]).addTo(map);
      if (!disabled) {
        marker.on("dragend", () => {
          const ll = marker.getLngLat();
          emitChange(ll.lat, ll.lng);
          runReverseGeocode(ll.lat, ll.lng);
        });
      }
      markerRef.current = marker;
    };

    ensureMarker(center.lat, center.lng);

    // MapLibre merender panel attribution expanded pada paint pertama — buang
    // class-nya supaya mulai dalam keadaan collapsed (kredit tetap terjangkau).
    const collapseAttribution = () => {
      containerRef.current?.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
    };
    const resize = () => {
      map.resize();
      collapseAttribution();
    };

    // Kegagalan sebelum event `load` (style 4xx/5xx, worker mati, WebGL context
    // hilang) dianggap fatal; error tile individual sesudah load dibiarkan.
    const reportFailure = (message: string) => {
      if (loaded || failed) return;
      failed = true;
      window.clearTimeout(timeoutId);
      observer?.disconnect();
      observer = null;
      marker?.remove();
      marker = null;
      markerRef.current = null;
      if (mapRef.current) {
        mapRef.current = null;
        map.remove();
      }
      latestRef.current.onUnavailable?.(new Error(message));
    };
    timeoutId = window.setTimeout(() => reportFailure("Peta OpenFreeMap tidak kunjung termuat"), OSM_LOAD_TIMEOUT_MS);

    map.once("load", () => {
      if (failed) return;
      loaded = true;
      window.clearTimeout(timeoutId);
      collapseAttribution();
      setIsStyleLoaded(true);
    });
    map.on("error", () => reportFailure("Peta OpenFreeMap gagal dimuat"));

    if (!disabled) {
      map.on("click", (e: any) => {
        ensureMarker(e.lngLat.lat, e.lngLat.lng);
        emitChange(e.lngLat.lat, e.lngLat.lng);
        runReverseGeocode(e.lngLat.lat, e.lngLat.lng);
      });
    }

    resize();
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(resize);
      observer.observe(containerRef.current as HTMLDivElement);
    }
    window.addEventListener("resize", resize);

    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener("resize", resize);
      observer?.disconnect();
      marker?.remove();
      markerRef.current = null;
      // map.remove() sudah bisa dipanggil reportFailure — guard agar tidak dua kali.
      if (mapRef.current) {
        mapRef.current = null;
        map.remove();
      }
      setIsStyleLoaded(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lib, styleUrl, disabled, defaultZoom, emitChange, runReverseGeocode]);

  // =========================================================
  // SYNC EXTERNAL VALUE CHANGES
  // =========================================================
  useEffect(() => {
    const lat = value?.latitude;
    const lng = value?.longitude;
    if (!mapRef.current || !markerRef.current || lat == null || lng == null) return;

    const current = markerRef.current.getLngLat();
    if (current && Math.abs(current.lat - lat) < 0.00001 && Math.abs(current.lng - lng) < 0.00001) return;

    markerRef.current.setLngLat([lng, lat]);
    mapRef.current.easeTo({ center: [lng, lat] });
  }, [value?.latitude, value?.longitude]);

  // =========================================================
  // DEBOUNCED PHOTON SEARCH
  // =========================================================
  useEffect(() => {
    const text = query.trim();
    if (skipSearchRef.current) {
      skipSearchRef.current = false;
      setResults([]);
      setSearchError(null);
      setSearching(false);
      return;
    }
    if (text.length < 3) {
      setResults([]);
      setSearchError(null);
      setSearching(false);
      return;
    }

    setSearching(true);
    searchAbortRef.current?.abort();
    const controller = new AbortController();
    searchAbortRef.current = controller;

    const timer = window.setTimeout(() => {
      searchPlaces(text, controller.signal)
        .then((found) => {
          if (controller.signal.aborted) return;
          setResults(found);
          setSearchError(found.length === 0 ? "Tidak ada hasil untuk area Indonesia." : null);
        })
        .catch((error: Error) => {
          if (controller.signal.aborted || error.name === "AbortError") return;
          // Kegagalan pencarian tidak ditampilkan sebagai pesan error di UI — cukup
          // dicatat untuk debugging, daftar saran tetap kosong.
          console.warn("[GeotaggingInput] pencarian lokasi gagal", error);
          setResults([]);
          setSearchError(null);
        })
        .finally(() => !controller.signal.aborted && setSearching(false));
    }, 400);

    return () => window.clearTimeout(timer);
  }, [query]);

  // Hentikan request geocoding yang masih berjalan saat unmount.
  useEffect(
    () => () => {
      searchAbortRef.current?.abort();
      reverseAbortRef.current?.abort();
    },
    [],
  );

  const handlePickSuggestion = (place: PlaceSuggestion) => {
    if (place.latitude == null || place.longitude == null) return;
    skipSearchRef.current = true;
    setResults([]);
    setQuery(place.label);
    markerRef.current?.setLngLat([place.longitude, place.latitude]);
    mapRef.current?.easeTo({ center: [place.longitude, place.latitude], zoom: 15 });
    emitChange(place.latitude, place.longitude);
    latestRef.current.onAddressChange?.(place.label);
  };

  return (
    <>
      <div className="relative">
        <Input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          disabled={disabled || !lib}
          className="w-full"
        />
        {results.length > 0 && (
          <ul className="absolute inset-x-0 top-full z-50 mt-1 max-h-56 overflow-y-auto rounded-md border border-border bg-background shadow-md">
            {results.map((place, index) => (
              <li key={`${place.latitude},${place.longitude},${index}`}>
                <button
                  type="button"
                  className="flex w-full items-start gap-2 px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground"
                  onClick={() => handlePickSuggestion(place)}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="mt-0.5 shrink-0 text-primary"
                  >
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span className="min-w-0 leading-snug">{place.label}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {searchError && !searching && query.trim().length >= 3 && <p className="text-xs text-muted-foreground">{searchError}</p>}

      <div className="relative w-full" style={{ height: `${mapHeight}px` }}>
        <div ref={containerRef} className="h-full w-full rounded-md border border-border" />
        {!isStyleLoaded && !loaderError && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-md border border-border bg-muted/60">
            <Spinner size="sm" fullPage={false} label={isLoading ? "Memuat engine peta..." : "Memuat tampilan peta..."} />
          </div>
        )}
      </div>

      <p className="text-xs text-muted-foreground">Klik pada peta atau cari lokasi untuk memilih titik koordinat</p>
    </>
  );
}
