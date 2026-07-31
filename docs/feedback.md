# Progress, Skeleton & Spinner

Komponen feedback loading: progress bar, placeholder skeleton, dan spinner.

## Import

```tsx
import { Progress, Skeleton, SkeletonLoader, Spinner } from "@ubud-ui/react-ui-kit";
```

## Progress

Progress bar 0–100:

```tsx
<Progress value={66} />
```

## Skeleton

Placeholder bebas bentuk — atur ukuran via `className`:

```tsx
<Skeleton className="h-10 w-10 rounded-full" />
<Skeleton className="h-4 w-48" />
```

## SkeletonLoader

Preset skeleton siap pakai — `variant`: `profile` | `text` | `table` | `form` | `card`; `count` = jumlah baris/kartu:

```tsx
{
  isLoading ? <SkeletonLoader variant="table" count={3} /> : <MyTable rows={rows} />;
}
```

## Spinner

`fullPage` default **true** (overlay satu layar penuh); set `false` untuk inline. `size`: `sm` | `default` | `lg` | `xl`:

```tsx
// Overlay penuh saat halaman loading
{
  isLoading && <Spinner label="Memuat data..." />;
}

// Inline di dalam tombol/baris
<Spinner fullPage={false} size="sm" />;
```

## Kapan pakai yang mana

- **Skeleton/SkeletonLoader**: initial load konten yang bentuknya sudah diketahui (tabel, kartu, form).
- **Spinner**: aksi singkat / transisi halaman yang bentuk kontennya belum pasti.
- **Progress**: proses dengan persentase terukur (upload, wizard multi-step).
