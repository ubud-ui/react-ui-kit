import { Fragment, useCallback, useState } from "react";
import { Button } from "@/components/shadcn";
import { cn } from "@/libs/utils";
import { DEFAULT_CENTER } from "./constants";
import { GoogleMapsLayer } from "./google-maps-layer";
import { ManualCoordinateInput } from "./manual-coordinate-input";
import { OsmMapsLayer } from "./osm-maps-layer";
import { useGoogleMapsLoader } from "./use-google-maps-loader";
import type { GeotaggingInputProps, GeotaggingMapMode, GeotaggingValue } from "./types";

export type { GeotaggingInputProps, GeotaggingMapMode, GeotaggingValue } from "./types";

// =========================================================
// COMPONENT
// =========================================================
/**
 * GeotaggingInput — pemilihan titik koordinat dengan rantai fallback:
 *
 * 1. Google Maps  : dipakai bila `apiKey` terisi dan API-nya sehat.
 * 2. OSM (gratis) : MapLibre + OpenFreeMap + Photon — aktif otomatis saat key
 *    kosong, atau saat Google gagal (script CDN mati, invalid key, billing
 *    belum aktif, `gm_authFailure`).
 * 3. Input manual : fallback terakhir bila OSM ikut gagal (WebGL mati, CDN
 *    gaya/tile tidak bisa dimuat), dan juga selalu bisa dibuka lewat toggle.
 */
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
    enableOsmFallback = true,
    allowManualInput = true,
    osmStyle,
    osmStyleUrl,
    manualInputToggleLabel = "Isi koordinat manual",
  } = props;

  const hasApiKey = Boolean(apiKey && apiKey.trim());
  const { isLoaded: isGoogleLoaded, loadError: googleLoadError } = useGoogleMapsLoader(hasApiKey ? apiKey : undefined);

  const [googleInitError, setGoogleInitError] = useState<string | null>(null);
  const [osmError, setOsmError] = useState<string | null>(null);
  const [manualToggled, setManualToggled] = useState(false);

  // Komponen ini juga boleh dipakai tanpa `value` (uncontrolled): koordinat
  // terakhir disimpan internal supaya mode manual/peta tetap sinkron saat toggle.
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<GeotaggingValue | undefined>(value);
  const currentValue = isControlled ? value : internalValue;

  const handleChange = useCallback(
    (next: GeotaggingValue) => {
      if (!isControlled) setInternalValue(next);
      onChange?.(next);
    },
    [isControlled, onChange],
  );

  const handleGoogleUnavailable = useCallback((error: Error) => setGoogleInitError(error.message), []);
  const handleOsmUnavailable = useCallback((error: Error) => setOsmError(error.message), []);

  const googleFailed = Boolean(googleLoadError) || Boolean(googleInitError);
  const googleUnavailable = !hasApiKey || googleFailed;
  const mapMode: GeotaggingMapMode | null = googleUnavailable ? (enableOsmFallback && !osmError ? "osm" : null) : "google";
  const showManual = !mapMode || manualToggled;

  const layerProps = {
    value: currentValue,
    onChange: handleChange,
    onAddressChange,
    disabled,
    mapHeight,
    placeholder,
    defaultZoom,
    defaultCenter,
  };

  const manualNotice =
    !manualToggled && mapMode === null ? (
      <p className="text-sm text-destructive">
        {googleUnavailable && osmError
          ? "Gagal memuat Google Maps dan peta OpenStreetMap. Silakan isi koordinat secara manual di bawah ini."
          : "Peta tidak tersedia. Silakan isi koordinat secara manual di bawah ini."}
      </p>
    ) : null;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {!showManual && mapMode === "google" ? (
        // Keyed fragments memaksa remount penuh saat mode berpindah — tanpa ini
        // React memakai ulang container peta sebagai grid input manual sehingga
        // peta menutupi field input.
        <Fragment key="google-mode">
          <GoogleMapsLayer {...layerProps} isLoaded={isGoogleLoaded} onUnavailable={handleGoogleUnavailable} />
        </Fragment>
      ) : !showManual && mapMode === "osm" ? (
        <Fragment key="osm-mode">
          {googleFailed && (
            <p className="text-xs text-muted-foreground">
              Google Maps tidak dapat dimuat
              {googleLoadError ? ` (${googleLoadError.message})` : googleInitError ? ` (${googleInitError})` : ""} — memakai peta
              OpenStreetMap gratis.
            </p>
          )}
          <OsmMapsLayer {...layerProps} osmStyle={osmStyle} osmStyleUrl={osmStyleUrl} onUnavailable={handleOsmUnavailable} />
        </Fragment>
      ) : (
        <Fragment key="manual-mode">
          <ManualCoordinateInput
            value={currentValue}
            onChange={handleChange}
            disabled={disabled}
            notice={manualNotice}
            googleUnavailable={googleUnavailable}
          />
        </Fragment>
      )}

      {/* Toggle manual <-> peta. Tidak ditampilkan bila memang tidak ada peta yang bisa dipakai. */}
      {allowManualInput && mapMode && (
        <Button
          type="button"
          variant="link"
          size="none"
          className="w-fit justify-start text-xs"
          disabled={disabled}
          onClick={() => setManualToggled((prev) => !prev)}
        >
          {showManual ? "Tampilkan peta" : manualInputToggleLabel}
        </Button>
      )}
    </div>
  );
}
