import type { OsmStyleName } from "./constants";

// =========================================================
// PUBLIC TYPES
// =========================================================
export interface GeotaggingValue {
  latitude: number | null;
  longitude: number | null;
}

/** Mode peta yang aktif; `null` berarti tidak ada peta yang bisa dipakai. */
export type GeotaggingMapMode = "google" | "osm";

export interface GeotaggingInputProps {
  /**
   * Google Maps API key. Opsional — kalau tidak diisi (atau kosong) komponen
   * langsung memakai mode gratis OSM (MapLibre + OpenFreeMap + Photon).
   */
  apiKey?: string;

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

  /**
   * Aktifkan fallback ke peta gratis OSM saat Google Maps tidak dipakai atau
   * gagal dimuat (invalid key, billing belum aktif, script error). Default true.
   * Kalau dimatikan, kegagalan Google Maps langsung jatuh ke input manual.
   */
  enableOsmFallback?: boolean;

  /**
   * Tampilkan tombol toggle untuk membuka form isi koordinat manual di atas peta.
   * Default true.
   */
  allowManualInput?: boolean;

  /** Nama style OpenFreeMap yang dipakai mode OSM (default "liberty"). */
  osmStyle?: OsmStyleName;

  /**
   * Override penuh URL style MapLibre untuk mode OSM — dipakai bila konsumen
   * host style-nya sendiri. Mengabaikan `osmStyle`.
   */
  osmStyleUrl?: string;

  /** Label tombol pembuka form koordinat manual. */
  manualInputToggleLabel?: string;
}

// =========================================================
// INTERNAL LAYER TYPES
// =========================================================
/** Kontrak bersama layer Google Maps, layer OSM, dan form manual. */
export interface GeotaggingLayerProps {
  value?: GeotaggingValue;
  onChange?: (value: GeotaggingValue) => void;
  onAddressChange?: (address: string) => void;
  disabled?: boolean;
  mapHeight: number;
  placeholder: string;
  defaultZoom: number;
  defaultCenter: { lat: number; lng: number };
  /** Disebut saat layer ini akhirnya tidak bisa dipakai sama sekali. */
  onUnavailable?: (error: Error) => void;
}
