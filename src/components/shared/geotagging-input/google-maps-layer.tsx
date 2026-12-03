import { useCallback, useEffect, useRef } from "react";
import { Input } from "@/components/shadcn";
import { GOOGLE_TILES_TIMEOUT_MS, INDONESIA_BOUNDS } from "./constants";
import type { GeotaggingLayerProps } from "./types";

interface GoogleMapsLayerProps extends GeotaggingLayerProps {
  /** Scripts Maps JS API sudah termuat (dari useGoogleMapsLoader). */
  isLoaded: boolean;
  /**
   * Layer ini sedang terlihat. Induk menahan layer ini tetap ter-mount saat
   * mode lain aktif (display:none) supaya DOM yang masih dipegang Google /
   * SearchBox tidak hilang tiba-tiba — itu yang memicu error internal
   * "Failed to execute 'observe' on 'IntersectionObserver'".
   */
  visible?: boolean;
}

/**
 * Layer peta Google Maps: SearchBoxPlaces, klik peta, dan drag marker. Dipakai
 * hanya bila apiKey terisi dan Maps masih dianggap sehat — kegagalan apa pun
 * dilaporkan lewat `onUnavailable` supaya induk bisa jatuh ke mode OSM.
 */
export function GoogleMapsLayer({
  isLoaded,
  visible = true,
  value,
  onChange,
  onAddressChange,
  disabled,
  mapHeight,
  placeholder,
  defaultZoom,
  defaultCenter,
  onUnavailable,
}: GoogleMapsLayerProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const searchBoxRef = useRef<any>(null);
  const geocoderRef = useRef<any>(null);
  const tilesWatchdogRef = useRef<number | null>(null);

  const emitChange = useCallback(
    (lat: number, lng: number) => {
      onChange?.({ latitude: lat, longitude: lng });
    },
    [onChange],
  );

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
      // Maps API tidak bisa dipakai (invalid key / billing belum aktif) —
      // serahkan ke induk untuk fallback ke OSM, lalu ke input manual.
      onUnavailable?.(new Error("Google Maps gagal diinisialisasi"));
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

    // Script bisa termuat dan Map bisa dibuat walaupun peta pada akhirnya tidak
    // pernah menyajikan tile — misalnya kuota harian Maps Demo Key habis atau
    // billing belum aktif, di mana Google TIDAK memanggil gm_authFailure lagi.
    // Peta semacam ini terlihat seperti kanvas kosong, jadi kita awasi event
    // tilesloaded dan anggap Maps tidak tersedia bila tidak pernah fires.
    let tilesRendered = false;
    const tilesListener = window.google.maps.event.addListenerOnce(map, "tilesloaded", () => {
      tilesRendered = true;
      if (tilesWatchdogRef.current !== null) {
        window.clearTimeout(tilesWatchdogRef.current);
        tilesWatchdogRef.current = null;
      }
    });
    tilesWatchdogRef.current = window.setTimeout(() => {
      if (tilesRendered) return;
      window.google?.maps?.event?.removeListener(tilesListener);
      onUnavailable?.(new Error("Google Maps tidak dapat menampilkan peta (kuota harian habis atau billing belum aktif)"));
    }, GOOGLE_TILES_TIMEOUT_MS);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, defaultZoom, defaultCenter, disabled, emitChange, reverseGeocode, onUnavailable]);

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
  // RESIZE SAAT KEMBALI TERLIHAT
  // =========================================================
  // Peta yang sempat display:none menyimpan ukuran lama (0x0) → tile hanya
  // ter-render sebagian sampai kita paksa layout ulang.
  useEffect(() => {
    if (!visible || !mapRef.current || !window.google?.maps) return;
    window.google.maps.event.trigger(mapRef.current, "resize");
  }, [visible]);

  // =========================================================
  // CLEANUP
  // =========================================================
  useEffect(() => {
    return () => {
      if (tilesWatchdogRef.current !== null) {
        window.clearTimeout(tilesWatchdogRef.current);
        tilesWatchdogRef.current = null;
      }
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

  return (
    <>
      <Input ref={searchInputRef} type="text" placeholder={placeholder} disabled={disabled || !isLoaded} className="w-full" />

      <div ref={mapContainerRef} className="w-full rounded-md border border-border" style={{ height: `${mapHeight}px` }} />

      <p className="text-xs text-muted-foreground">Klik pada peta atau cari lokasi untuk memilih titik koordinat</p>
    </>
  );
}
