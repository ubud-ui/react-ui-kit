import { INDONESIA_BIAS_RECT, PHOTON_BASE_URL } from "./constants";
import type { GeotaggingValue } from "./types";

/**
 * Photon geocoder (https://photon.komoot.io) — open-source, berbasis OSM, tanpa
 * API key. Port dari free-mode provider di bondulu (shared/components/map).
 *
 * Respons berbentuk GeoJSON: `coordinates` = [lon, lat] dan tidak ada field
 * "formatted" tunggal, jadi label alamat dirakit dari properti terstruktur.
 *
 * CATATAN: instance publik komoot hanya fair-use (tanpa SLA). Untuk traffic
 * produksi besar, self-host Photon — modul ini tidak perlu berubah.
 */

export interface PlaceSuggestion extends GeotaggingValue {
  label: string;
}

interface PhotonProperties {
  name?: string;
  street?: string;
  housenumber?: string;
  postcode?: string;
  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
  county?: string;
  state?: string;
  country?: string;
}

interface PhotonFeature {
  geometry?: { coordinates?: number[] };
  properties?: PhotonProperties;
}

/** Rakis satu baris label alamat dari properti Photon yang terstruktur. */
function formatPhotonAddress(p: PhotonProperties): string {
  const street = p.street ? `${p.street}${p.housenumber ? ` ${p.housenumber}` : ""}` : "";
  const locality = p.city ?? p.town ?? p.village ?? p.municipality ?? "";
  const parts = [p.name, street, [p.postcode, locality].filter(Boolean).join(" "), p.county, p.state, p.country];
  return parts.filter((s): s is string => !!s && s.trim().length > 0).join(", ");
}

function toSuggestion(feature: PhotonFeature): PlaceSuggestion | null {
  const coords = feature.geometry?.coordinates;
  if (!Array.isArray(coords) || coords.length < 2) return null;
  const [lon, lat] = coords as [number, number];
  if (typeof lat !== "number" || typeof lon !== "number") return null;
  const label = feature.properties ? formatPhotonAddress(feature.properties) : "";
  if (!label) return null;
  return { latitude: lat, longitude: lon, label };
}

/** Saran alamat untuk query bebas, dengan bias ke wilayah Indonesia. */
export async function searchPlaces(query: string, signal?: AbortSignal): Promise<PlaceSuggestion[]> {
  const params = new URLSearchParams({
    q: query,
    limit: "8",
    // Photon hanya menerima lang default/de/en/fr — `id` ditolak, jadi kita
    // biarkan default supaya nama kembali dalam bentuk lokal.
    bbox: INDONESIA_BIAS_RECT,
  });

  const response = await fetch(`${PHOTON_BASE_URL}/api/?${params.toString()}`, { signal });
  if (!response.ok) throw new Error("Pencarian alamat gagal. Silakan coba lagi.");

  const json = (await response.json()) as { features?: PhotonFeature[] };
  return (json.features ?? []).map(toSuggestion).filter((s): s is PlaceSuggestion => s !== null);
}

/** Alamat terbaik untuk satu titik; null bila tidak ketemu (UI tampil koordinat mentah). */
export async function reverseGeocode(value: GeotaggingValue, signal?: AbortSignal): Promise<string | null> {
  if (value.latitude == null || value.longitude == null) return null;

  const params = new URLSearchParams({
    lat: String(value.latitude),
    lon: String(value.longitude),
  });

  try {
    const response = await fetch(`${PHOTON_BASE_URL}/reverse?${params.toString()}`, { signal });
    if (!response.ok) return null;

    const json = (await response.json()) as { features?: PhotonFeature[] };
    const first = json.features?.[0];
    return first?.properties ? formatPhotonAddress(first.properties) || null : null;
  } catch {
    // Gagal reverse geocode tidak boleh memblokir pemilihan titik.
    return null;
  }
}
