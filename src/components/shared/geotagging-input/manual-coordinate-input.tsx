import { useEffect, useRef, useState } from "react";
import { Alert, Input } from "@/components/shadcn";
import type { GeotaggingValue } from "./types";

interface ManualCoordinateInputProps {
  value?: GeotaggingValue;
  onChange?: (value: GeotaggingValue) => void;
  disabled?: boolean;
  /** Pesan yang menjelaskan kenapa peta tidak tampil (fallback otomatis). */
  notice?: React.ReactNode;
  /** Google Maps tidak bisa dipakai → saran memakai OpenStreetMap. */
  googleUnavailable?: boolean;
}

/**
 * Input koordinat manual — lapisan fallback paling bawah sekaligus mode yang
 * bisa dibuka sendiri lewat toggle pada mode peta. Valid rentang dijaga di sini
 * (lat -90..90, lng -180..180) dan nilai hanya di-emit saat field terkait valid.
 */
export function ManualCoordinateInput({ value, onChange, disabled, notice, googleUnavailable }: ManualCoordinateInputProps) {
  const [localLat, setLocalLat] = useState<string>(value?.latitude != null ? String(value.latitude) : "");
  const [localLng, setLocalLng] = useState<string>(value?.longitude != null ? String(value.longitude) : "");

  // Nilai terakhir yang kita emit — dipakai untuk membedakan perubahan dari luar
  // (mis. form reset) dari ketikan user sendiri, supaya tidak menimpa "−6." jadi "−6".
  const lastEmittedRef = useRef<GeotaggingValue | null>(null);

  useEffect(() => {
    const next: GeotaggingValue = { latitude: value?.latitude ?? null, longitude: value?.longitude ?? null };
    const prev = lastEmittedRef.current;
    if (prev && prev.latitude === next.latitude && prev.longitude === next.longitude) return;

    setLocalLat(next.latitude != null ? String(next.latitude) : "");
    setLocalLng(next.longitude != null ? String(next.longitude) : "");
  }, [value?.latitude, value?.longitude]);

  const parseLat = (raw: string) => {
    const num = parseFloat(raw);
    return !isNaN(num) && num >= -90 && num <= 90 ? num : null;
  };
  const parseLng = (raw: string) => {
    const num = parseFloat(raw);
    return !isNaN(num) && num >= -180 && num <= 180 ? num : null;
  };

  const emit = (next: GeotaggingValue) => {
    lastEmittedRef.current = next;
    onChange?.(next);
  };

  const handleLatChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setLocalLat(raw);
    const lat = parseLat(raw);
    if (lat === null) return;
    emit({ latitude: lat, longitude: parseLng(localLng) ?? value?.longitude ?? null });
  };

  const handleLngChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setLocalLng(raw);
    const lng = parseLng(raw);
    if (lng === null) return;
    emit({ latitude: parseLat(localLat) ?? value?.latitude ?? null, longitude: lng });
  };

  const parsedLat = parseFloat(localLat);
  const parsedLng = parseFloat(localLng);
  const hasValidCoords =
    !isNaN(parsedLat) && !isNaN(parsedLng) && parsedLat >= -90 && parsedLat <= 90 && parsedLng >= -180 && parsedLng <= 180;

  // Sumber saran: selama Google Maps sehat arahkan user ke Google Maps, kalau
  // tidak (fallback penuh) pakai OpenStreetMap yang memang tidak butuh key.
  const guide = googleUnavailable
    ? {
        steps: [
          <>
            Buka{" "}
            <a href="https://www.openstreetmap.org" target="_blank" rel="noreferrer" className="font-medium underline">
              OpenStreetMap
            </a>{" "}
            lalu cari lokasi yang Anda maksud.
          </>,
          "Klik titik lokasi pada peta, lalu buka panel Share (ikon tanda panah) — koordinat tampil di kolom Latitude/Longitude.",
          <>
            Koordinat berformat <span className="font-mono">-6.2088, 106.8456</span>: angka pertama adalah Latitude, angka kedua adalah
            Longitude.
          </>,
        ],
        footer: (
          <>
            Format koordinat lengkap dapat dilihat pada{" "}
            <a href="https://wiki.openstreetmap.org/wiki/Coordinates" target="_blank" rel="noreferrer" className="font-medium underline">
              dokumentasi OpenStreetMap
            </a>
            .
          </>
        ),
      }
    : {
        steps: [
          <>
            Buka{" "}
            <a href="https://www.google.com/maps" target="_blank" rel="noreferrer" className="font-medium underline">
              Google Maps
            </a>{" "}
            lalu cari lokasi yang Anda maksud.
          </>,
          "Klik kanan pada titik lokasi di peta, lalu pilih opsi pertama — koordinat akan otomatis tersalin.",
          <>
            Koordinat berformat <span className="font-mono">-6.2088, 106.8456</span>: angka pertama adalah Latitude, angka kedua adalah
            Longitude.
          </>,
        ],
        footer: (
          <>
            Pelajari lebih lanjut di{" "}
            <a href="https://support.google.com/maps/answer/18539" target="_blank" rel="noreferrer" className="font-medium underline">
              artikel bantuan Google Maps
            </a>
            .
          </>
        ),
      };

  return (
    <>
      {notice}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">Latitude</label>
          <Input type="number" step="any" placeholder="Latitude" value={localLat} onChange={handleLatChange} disabled={disabled} />
          <span className="text-xs text-muted-foreground">Posisi utara–selatan, nilai antara -90 dan 90 (contoh: -6.2088)</span>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">Longitude</label>
          <Input type="number" step="any" placeholder="Longitude" value={localLng} onChange={handleLngChange} disabled={disabled} />
          <span className="text-xs text-muted-foreground">Posisi timur–barat, nilai antara -180 dan 180 (contoh: 106.8456)</span>
        </div>
      </div>

      {/* Preview link — hanya tampil saat kedua koordinat sudah valid */}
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

      {/* Panduan memperoleh koordinat secara manual */}
      <Alert
        variant="info"
        title="Cara mendapatkan koordinat lokasi Anda"
        className="text-sm"
        description={
          <div className="space-y-2 text-xs">
            <ol className="ml-4 list-decimal space-y-1">
              {guide.steps.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ol>
            <p>{guide.footer}</p>
          </div>
        }
      />
    </>
  );
}
