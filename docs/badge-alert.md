# Badge & Alert

Label status kecil (Badge) dan panel pesan kontekstual (Alert).

## Import

```tsx
import { Alert, AlertDescription, AlertTitle, Badge } from "@ubud-ui/react-ui-kit";
```

## Badge

| Prop      | Nilai                                                                                                                 | Default   |
| --------- | --------------------------------------------------------------------------------------------------------------------- | --------- |
| `variant` | `default` `secondary` `tertiary` `destructive` `outline` `info` `success` `warning` `danger` `orange` `purple` `gray` | `default` |
| `shape`   | `pill` (kapsul) \| `default` (sudut membulat biasa)                                                                   | `pill`    |

```tsx
<Badge variant="success">3 lowongan</Badge>
<Badge variant="warning" shape="default">Menunggu</Badge>
<Badge variant="gray">Nonaktif</Badge>
```

## Alert

| Prop          | Nilai                                         | Keterangan                                 |
| ------------- | --------------------------------------------- | ------------------------------------------ |
| `variant`     | `default` `info` `success` `warning` `danger` | Warna & icon menyesuaikan                  |
| `title`       | `string`                                      | Shortcut — tanpa perlu `AlertTitle` manual |
| `description` | `string`                                      | Shortcut — tanpa perlu `AlertDescription`  |
| `onClose`     | `() => void`                                  | Opsional; bila diisi muncul tombol tutup   |

### Cara singkat (shortcut props)

```tsx
<Alert variant="success" title="Berhasil" description="Data berhasil disimpan." />
<Alert variant="danger" title="Gagal" description="Terjadi kesalahan." onClose={handleClose} />
```

### Cara komposisi (kontrol penuh isi)

```tsx
<Alert>
  <AlertTitle>Informasi</AlertTitle>
  <AlertDescription>Konten bebas di sini — boleh berisi tombol, link, dsb.</AlertDescription>
</Alert>
```
