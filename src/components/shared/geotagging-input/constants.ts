/**
 * Konstanta shared untuk GeotaggingInput: batas viewport, default center, dan
 * alamat resource untuk mode gratis (OSM).
 *
 * Semua URL engine/geocoder sengaja dimuat dari CDN supaya komponen ini tetap
 * nol-dependency: konsumen tidak perlu memasang maplibre-gl kalau cuma memakai
 * mode Google Maps.
 */

export const INDONESIA_BOUNDS = {
  south: -11.0,
  north: 6.0,
  west: 95.0,
  east: 141.0,
};

export const DEFAULT_CENTER = { lat: -6.2088, lng: 106.8456 }; // Jakarta

/** Titik probe Geocoder untuk mendeteksi billing/kuota yang tidak dilaporkan gm_authFailure. */
export const GOOGLE_BASE_CENTER = DEFAULT_CENTER;

/** MapLibre GL JS v5 adalah rilis terakhir yang masih menyediakan build UMD. */
export const MAPLIBRE_VERSION = "5.6.2";
export const MAPLIBRE_SCRIPT_URL = `https://cdn.jsdelivr.net/npm/maplibre-gl@${MAPLIBRE_VERSION}/dist/maplibre-gl.js`;
export const MAPLIBRE_CSS_URL = `https://cdn.jsdelivr.net/npm/maplibre-gl@${MAPLIBRE_VERSION}/dist/maplibre-gl.css`;

/** OpenFreeMap: vektor style berbasis OSM — tanpa API key, bebas pakai komersial. */
export const OPENFREEMAP_STYLE_BASE_URL = "https://tiles.openfreemap.org/styles";
export type OsmStyleName = "liberty" | "positron" | "fiord";
export const DEFAULT_OSM_STYLE: OsmStyleName = "liberty";

/** Photon (komoot) — geocoder OSM open-source, tanpa API key. */
export const PHOTON_BASE_URL = "https://photon.komoot.io";

/** Box bias Indonesia untuk Photon: west,south,east,north (lon,lat,lon,lat). */
export const INDONESIA_BIAS_RECT = `${INDONESIA_BOUNDS.west},${INDONESIA_BOUNDS.south},${INDONESIA_BOUNDS.east},${INDONESIA_BOUNDS.north}`;

/** Batas waktu style peta dimuat sebelum kami nyatakan mode OSM gagal. */
export const OSM_LOAD_TIMEOUT_MS = 20000;

/**
 * Batas waktu tile Google Maps pertama kali tampil. Lewat batas ini tanpa satu
 * pun event `tilesloaded` berarti peta tidak akan pernah berguna (kuota harian
 * habis / billing belum aktif) — saat Google tidak memanggil gm_authFailure.
 */
export const GOOGLE_TILES_TIMEOUT_MS = 8000;
