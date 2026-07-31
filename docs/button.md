# Button

Tombol dengan sistem varian CVA — dipakai untuk semua aksi klik di aplikasi.

## Import

```tsx
import { Button } from "@ubud-ui/react-ui-kit";
```

## Props utama

| Prop       | Nilai                                                                                                | Default   | Keterangan                                                                      |
| ---------- | ---------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------- |
| `variant`  | `default` `secondary` `tertiary` `success` `warning` `danger` `destructive` `outline` `ghost` `link` | `default` | Gaya visual tombol                                                              |
| `size`     | `sm` `default` `lg` `icon` `none`                                                                    | `default` | `icon` = tombol persegi untuk icon; `none` = tanpa padding/height (link inline) |
| `asChild`  | `boolean`                                                                                            | `false`   | Render sebagai elemen anak (mis. `<Link>`) tanpa wrapper                        |
| `disabled` | `boolean`                                                                                            | `false`   | —                                                                               |

## Contoh pemakaian

```tsx
<Button variant="default" size="default" onClick={handleSave}>
  Simpan
</Button>

<Button variant="outline" size="sm" disabled={isPending}>
  Batal
</Button>

// Tombol icon
<Button variant="outline" size="icon" aria-label="Cari">
  <MagnifyingGlassIcon className="size-5" />
</Button>
```

### Link inline di tengah kalimat

`size="none"` menghilangkan padding/height sehingga tombol menyatu dengan alur teks:

```tsx
<p>
  Dengan menyetujui, Anda menerima{" "}
  <Button variant="link" size="none" onClick={openTerms}>
    syarat & ketentuan
  </Button>
  .
</p>
```

## Catatan

- `danger` vs `destructive`: keduanya merah — `destructive` mengikuti token shadcn, `danger` mengikuti skala warna brand.
- Demo live semua varian & ukuran: buka playground → section **Button**.
