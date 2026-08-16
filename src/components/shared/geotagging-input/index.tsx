import { Fragment, useEffect, useRef, useState, useCallback } from "react";
import { Input, Alert } from "@/components/shadcn";
import { cn } from "@/libs/utils";
import { useGoogleMapsLoader } from "./use-google-maps-loader";

// =========================================================
// TYPES
// =========================================================
export interface GeotaggingValue {
  latitude: number | null;
  longitude: number | null;
}

export interface GeotaggingInputProps {
  /** Google Maps API key (required) */
  apiKey: string;

  /** Current value — latitude/longitude object */
  value?: GeotaggingValue;

  /** Called whenever coordinates change */
  onChange?: (value: GeotaggingValue) => void;

  /** Called when a place is selected or map is clicked — returns formatted address */
  onAddressChange?: (address: string) => void;

  /** Map height in pixels (default 300) */
  mapHeight?: number;

  /** Placeholder text for the search input */
  placeholder?: string;

  /** Disable the entire component */
  disabled?: boolean;

  /** Additional className for the root container */
  className?: string;

  /** Default zoom level (default 13) */
  defaultZoom?: number;

  /** Default center when no value is provided (defaults to Jakarta) */
  defaultCenter?: { lat: number; lng: number };
}

// =========================================================
// INDONESIA BOUNDS
// =========================================================
const INDONESIA_BOUNDS = {
  south: -11.0,
  north: 6.0,
  west: 95.0,
  east: 141.0,
};

const DEFAULT_CENTER = { lat: -6.2088, lng: 106.8456 }; // Jakarta

// =========================================================
// COMPONENT
// =========================================================
export function GeotaggingInput(props: GeotaggingInputProps) {
  const {
    apiKey,
    value,
    onChange,
    onAddressChange,
    mapHeight = 300,
    placeholder = "Cari lokasi...",
    disabled = false,
    className,
    defaultZoom = 13,
    defaultCenter = DEFAULT_CENTER,
  } = props;

  const { isLoaded, loadError } = useGoogleMapsLoader(apiKey);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Store map instances in refs to avoid re-renders
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const searchBoxRef = useRef<any>(null);
  const geocoderRef = useRef<any>(null);

  // Local lat/lng state for the coordinate input fields
  const [localLat, setLocalLat] = useState<string>(value?.latitude != null ? String(value.latitude) : "");
  const [localLng, setLocalLng] = useState<string>(value?.longitude != null ? String(value.longitude) : "");

  // Set when the map itself fails to initialize (e.g. Maps API errors that gm_authFailure doesn't cover)
  const [mapInitError, setMapInitError] = useState(false);

  // Any Maps failure (script load, auth/billing, or init) switches the component to manual input mode
  const hasMapsError = Boolean(loadError) || mapInitError;

  // =========================================================
  // REVERSE GEOCODE
  // =========================================================
  const reverseGeocode = useCallback(
    (lat: number, lng: number) => {
      if (!window.google?.maps || !onAddressChange) return;
      if (!geocoderRef.current) {
        geocoderRef.current = new window.google.maps.Geocoder();
      }
      geocoderRef.current.geocode({ location: { lat, lng } }, (results: any, status: string) => {
        if (status === "OK" && results?.[0]) {
          onAddressChange(results[0].formatted_address);
        }
      });
    },
    [onAddressChange],
  );

  // =========================================================
  // EMIT CHANGE HELPER
  // =========================================================
  const emitChange = useCallback(
    (lat: number, lng: number) => {
      setLocalLat(String(lat));
      setLocalLng(String(lng));
      onChange?.({ latitude: lat, longitude: lng });
    },
    [onChange],
  );

  // =========================================================
  // INIT MAP
  // =========================================================
  useEffect(() => {
    if (!isLoaded || !mapContainerRef.current || mapRef.current) return;

    const center = value?.latitude != null && value?.longitude != null ? { lat: value.latitude, lng: value.longitude } : defaultCenter;

    let map: any;
    let marker: any;
    try {
      map = new window.google.maps.Map(mapContainerRef.current, {
        center,
        zoom: defaultZoom,
        restriction: {
          latLngBounds: INDONESIA_BOUNDS,
          strictBounds: false,
        },
      });

      marker = new window.google.maps.Marker({
        position: center,
        map,
        draggable: !disabled,
      });
    } catch {
      // Maps API unusable (invalid key / billing error) — fall back to manual inputs
      setMapInitError(true);
      return;
    }

    // Marker drag
    marker.addListener("dragend", () => {
      const pos = marker.getPosition();
      if (!pos) return;
      const lat = pos.lat();
      const lng = pos.lng();
      emitChange(lat, lng);
      reverseGeocode(lat, lng);
    });

    // Map click
    map.addListener("click", (e: any) => {
      if (disabled) return;
      const pos = e.latLng;
      if (!pos) return;
      marker.setPosition(pos);
      const lat = pos.lat();
      const lng = pos.lng();
      emitChange(lat, lng);
      reverseGeocode(lat, lng);
    });

    mapRef.current = map;
    markerRef.current = marker;
  }, [isLoaded, defaultZoom, defaultCenter, disabled, emitChange, reverseGeocode, value?.latitude, value?.longitude]);

  // =========================================================
  // INIT SEARCH BOX
  // =========================================================
  useEffect(() => {
    if (!isLoaded || !searchInputRef.current || searchBoxRef.current) return;

    const bounds = new window.google.maps.LatLngBounds(
      new window.google.maps.LatLng(INDONESIA_BOUNDS.south, INDONESIA_BOUNDS.west),
      new window.google.maps.LatLng(INDONESIA_BOUNDS.north, INDONESIA_BOUNDS.east),
    );

    const searchBox = new window.google.maps.places.SearchBox(searchInputRef.current, { bounds });

    searchBox.addListener("places_changed", () => {
      const places = searchBox.getPlaces();
      if (!places?.length) return;

      const place = places[0];
      if (!place.geometry?.location) return;

      const lat = place.geometry.location.lat();
      const lng = place.geometry.location.lng();

      emitChange(lat, lng);

      if (mapRef.current && markerRef.current) {
        mapRef.current.setCenter(place.geometry.location);
        mapRef.current.setZoom(15);
        markerRef.current.setPosition(place.geometry.location);
      }

      if (place.formatted_address && onAddressChange) {
        onAddressChange(place.formatted_address);
      }
    });

    searchBoxRef.current = searchBox;
  }, [isLoaded, emitChange, onAddressChange]);

  // =========================================================
  // SYNC EXTERNAL VALUE CHANGES
  // =========================================================
  useEffect(() => {
    if (!mapRef.current || !markerRef.current || !window.google?.maps) return;

    const lat = value?.latitude;
    const lng = value?.longitude;
    if (lat == null || lng == null) return;

    const currentPos = markerRef.current.getPosition();
    if (currentPos && Math.abs(currentPos.lat() - lat) < 0.00001 && Math.abs(currentPos.lng() - lng) < 0.00001) return;

    const newPos = new window.google.maps.LatLng(lat, lng);
    mapRef.current.setCenter(newPos);
    markerRef.current.setPosition(newPos);
  }, [value?.latitude, value?.longitude]);

  // =========================================================
  // CLEANUP
  // =========================================================
  useEffect(() => {
    return () => {
      if (searchBoxRef.current) {
        window.google?.maps?.event?.clearInstanceListeners(searchBoxRef.current);
        searchBoxRef.current = null;
      }
      if (mapRef.current) {
        window.google?.maps?.event?.clearInstanceListeners(mapRef.current);
        mapRef.current = null;
      }
      markerRef.current = null;
    };
  }, []);

  // =========================================================
  // MANUAL COORD INPUT HANDLERS
  // =========================================================
  const handleLatChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setLocalLat(raw);
    const num = parseFloat(raw);
    if (!isNaN(num) && num >= -90 && num <= 90) {
      onChange?.({ latitude: num, longitude: value?.longitude ?? null });
    }
  };

  const handleLNGChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setLocalLng(raw);
    const num = parseFloat(raw);
    if (!isNaN(num) && num >= -180 && num <= 180) {
      onChange?.({ latitude: value?.latitude ?? null, longitude: num });
    }
  };

  // =========================================================
  // RENDER
  // =========================================================
  const parsedLat = parseFloat(localLat);
  const parsedLng = parseFloat(localLng);
  const hasValidCoords =
    !isNaN(parsedLat) && !isNaN(parsedLng) && parsedLat >= -90 && parsedLat <= 90 && parsedLng >= -180 && parsedLng <= 180;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {!hasMapsError ? (
        // Keyed fragments force a full remount on mode switch — otherwise React
        // reuses the map container div (with Google's injected tiles/dialog)
        // as the manual input grid and the map covers the inputs.
        <Fragment key="maps-mode">
          {/* Search Input */}
          <Input ref={searchInputRef} type="text" placeholder={placeholder} disabled={disabled || !isLoaded} className="w-full" />

          {/* Map Container */}
          <div ref={mapContainerRef} className="w-full rounded-md border border-border" style={{ height: `${mapHeight}px` }} />

          {/* Helper text */}
          <p className="text-xs text-muted-foreground">Klik pada peta atau cari lokasi untuk memilih titik koordinat</p>
        </Fragment>
      ) : (
        <Fragment key="manual-mode">
          {/* Error State */}
          <p className="text-sm text-destructive">Gagal memuat Google Maps. Silakan isi koordinat secara manual di bawah ini.</p>

          {/* Manual coordinate inputs (fallback when Google Maps is unavailable) */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium">Latitude</label>
              <Input type="number" step="any" placeholder="Latitude" value={localLat} onChange={handleLatChange} disabled={disabled} />
              <span className="text-xs text-muted-foreground">Posisi utara–selatan, nilai antara -90 dan 90 (contoh: -6.2088)</span>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium">Longitude</label>
              <Input type="number" step="any" placeholder="Longitude" value={localLng} onChange={handleLNGChange} disabled={disabled} />
              <span className="text-xs text-muted-foreground">Posisi timur–barat, nilai antara -180 dan 180 (contoh: 106.8456)</span>
            </div>
          </div>

          {/* Preview link — only shown once both coordinates are valid */}
          {hasValidCoords && (
            <a
              href={`https://www.google.com/maps?q=${parsedLat},${parsedLng}`}
              target="_blank"
              rel="noreferrer"
              className="w-fit text-sm font-medium underline"
            >
              Lihat preview lokasi di Google Maps
            </a>
          )}

          {/* Guidance on how to obtain coordinates manually from Google Maps */}
          <Alert
            variant="info"
            title="Cara mendapatkan koordinat lokasi Anda"
            className="text-sm"
            description={
              <div className="space-y-2 text-xs">
                <ol className="ml-4 list-decimal space-y-1">
                  <li>
                    Buka{" "}
                    <a href="https://www.google.com/maps" target="_blank" rel="noreferrer" className="font-medium underline">
                      Google Maps
                    </a>{" "}
                    lalu cari lokasi yang Anda maksud.
                  </li>
                  <li>Klik kanan pada titik lokasi di peta, lalu pilih opsi pertama — koordinat akan otomatis tersalin.</li>
                  <li>
                    Koordinat berformat <span className="font-mono">-6.2088, 106.8456</span>: angka pertama adalah Latitude, angka kedua
                    adalah Longitude.
                  </li>
                </ol>
                <p>
                  Pelajari lebih lanjut di{" "}
                  <a href="https://support.google.com/maps/answer/18539" target="_blank" rel="noreferrer" className="font-medium underline">
                    artikel bantuan Google Maps
                  </a>
                  .
                </p>
              </div>
            }
          />
        </Fragment>
      )}
    </div>
  );
}
