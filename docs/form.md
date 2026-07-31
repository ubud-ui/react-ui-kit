# Form Standar (React Hook Form + Zod)

Standar pembuatan form di semua aplikasi yang memakai ui-kit ini. Tujuannya: setiap form punya struktur, validasi, dan perilaku yang sama — mudah dibaca, mudah di-review, dan konsisten secara visual.

Lihat contoh hidup di playground bagian **Form Standar** (form lengkap di dalam `FloatingSheet`).

## Import

```tsx
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage, FormSection } from "@ubud-ui/react-ui-kit";
```

Dependensi di sisi aplikasi (bukan bawaan ui-kit):

```bash
npm install zod @hookform/resolvers
```

> `react-hook-form` sudah menjadi dependency ui-kit — tidak perlu di-install terpisah.

## Aturan Standar Form

1. **Schema zod = satu-satunya sumber validasi.** Semua aturan (wajib, min/max, format) ditulis di schema, bukan tersebar di komponen. Pesan error dalam bahasa Indonesia.
2. **DTO diturunkan dari schema** dengan `z.infer<typeof schema>` — jangan menulis type/interface form manual.
3. **`defaultValues` wajib lengkap** untuk semua field supaya form controlled sejak render pertama (hindari warning "uncontrolled to controlled").
4. **Anatomi field selalu sama:** `FormField → FormItem → FormLabel → FormControl → (FormDescription) → FormMessage`.
5. **Field wajib ditandai lewat `FormLabel required`** (tanda `*` merah otomatis) — jangan menulis asterisk manual di teks label.
6. **Kelompokkan field per topik dengan `FormSection`** begitu form punya lebih dari ±4 field.
7. **Saat submit berjalan:** semua tombol `disabled={isPending}` dan label tombol berubah (mis. `"Sedang menyimpan..."`); sukses → `toast.success` + tutup sheet + `form.reset()`.
8. **Tombol submit selalu `type="submit"` di dalam `<form>`**; tombol sekunder (Batal/Kembali) selalu `type="button"` supaya tidak ikut men-submit.

```tsx
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

const productFormSchema = z.object({
  name: z.string().min(3, "Nama produk minimal 3 karakter"),
  category: z.string().min(1, "Kategori wajib dipilih"),
  description: z.string().optional(),
});

type ProductFormDto = z.infer<typeof productFormSchema>;

const form = useForm<ProductFormDto>({
  resolver: zodResolver(productFormSchema),
  defaultValues: { name: "", category: "", description: "" },
});
```

## Anatomi Field

```tsx
<FormField
  control={form.control}
  name="name"
  render={({ field }) => (
    <FormItem>
      <FormLabel required>Nama Produk</FormLabel>
      <FormControl>
        <Input placeholder="cth. Kopi Gayo" {...field} />
      </FormControl>
      <FormDescription>Opsional — teks bantuan di bawah input.</FormDescription>
      <FormMessage /> {/* pesan error dari zod, muncul otomatis */}
    </FormItem>
  )}
/>
```

- `FormItem` memberi jarak vertikal standar label → input → error (`grid gap-2`).
- `FormLabel` otomatis merah saat field error; prop `required` menambah tanda `*`.
- `FormControl` menyambungkan `id`, `aria-describedby`, dan `aria-invalid` ke input.
- Komponen non-input-native (Select, Switch, Checkbox, DatePicker) dihubungkan manual: `value={field.value}` + `onValueChange={field.onChange}` (atau `checked`/`onCheckedChange`).

## FormSection — pengelompokan field

```tsx
import { FormSection } from "@ubud-ui/react-ui-kit";
import { CubeIcon } from "@heroicons/react/24/outline";

<FormSection icon={<CubeIcon className="size-5" />} title="Informasi Produk" description="Identitas produk di katalog">
  {/* ...FormField... */}
</FormSection>;
```

| Prop               | Tipe        | Default | Keterangan                                                               |
| ------------------ | ----------- | ------- | ------------------------------------------------------------------------ |
| `title`            | `string`    | —       | Judul section (wajib)                                                    |
| `icon`             | `ReactNode` | —       | Icon dalam kotak primary lembut; saat ada, field di-indent sejajar judul |
| `description`      | `string`    | —       | Deskripsi singkat di bawah judul                                         |
| `className`        | `string`    | —       | Override wrapper section                                                 |
| `contentClassName` | `string`    | —       | Override area field (default `space-y-5` + `sm:pl-12` saat ada icon)     |

Antar `FormSection` beri jarak `space-y-8` pada container form.

## Form di dalam Sheet

Standar penempatan tombol: **`<form>` membungkus `SheetBody` + `SheetFooter`**, sehingga tombol submit tetap berada di dalam form secara native — Enter-to-submit jalan, tidak butuh atribut `form="form-id"`, body tetap scroll, dan header/footer diam dengan border bawaan.

```tsx
<FloatingSheet open={open} onOpenChange={handleOpenChange} confirmClose contentClassName="sm:max-w-xl">
  {(requestClose) => (
    <>
      <SheetHeader className="text-left">
        <SheetTitle>Tambah Produk</SheetTitle>
        <SheetDescription>Lengkapi form berikut</SheetDescription>
      </SheetHeader>

      <Form {...form}>
        {/* flex min-h-0 flex-1 flex-col menggantikan peran flex SheetContent —
            tanpa gap supaya konten scroll terpotong pas di border header/footer */}
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
          <SheetBody className="space-y-8">{/* ...FormSection... */}</SheetBody>

          <SheetFooter>
            <Button type="button" variant="outline" onClick={requestClose} disabled={isPending}>
              Batal
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Sedang menyimpan..." : "Simpan"}
            </Button>
          </SheetFooter>
        </form>
      </Form>
    </>
  )}
</FloatingSheet>
```

Catatan:

- `SheetFooter` sudah punya border atas full-width bawaan (pasangan `SheetHeader` yang ber-border bawah) — tidak perlu styling sticky/border manual.
- Kalau tombol submit **terpaksa** berada di luar elemen `<form>` (mis. footer dirender komponen lain), pakai atribut HTML `form`: beri `<form id="product-form">` lalu `<Button type="submit" form="product-form">`. Ini fallback, bukan standar utama.
- Reset form saat sheet ditutup: panggil `form.reset(DEFAULT_VALUES)` di `onOpenChange(false)`.
- Untuk form yang mengubah data, gabungkan dengan `confirmClose` pada `FloatingSheet` supaya user tidak kehilangan isian karena tidak sengaja menutup — lihat [docs/sheet-drawer.md](./sheet-drawer.md).

## Form multi-step

Untuk wizard multi-step di satu sheet: satu schema + satu komponen form per step, state DTO per step disimpan di parent, dan tombol "Kembali" bertipe `type="button"`. Validasi ulang semua step (`schema.safeParse`) sebelum submit final, lalu lompat ke step pertama yang gagal.

## Kapan pakai yang mana

- **Form ≤ 3 field sederhana** (mis. rename, ubah status) → cukup `FormField` tanpa `FormSection`, bisa di `Dialog`.
- **Form entitas lengkap** (create/edit dengan banyak field) → `FloatingSheet` + `FormSection` per topik + `confirmClose`.
- **Field upload file** → gunakan [StorageFileUploader](./storage.md) / [ChunkStorageFileUploader](./chunk-storage.md), simpan `uploadedFiles[].id` ke field form lewat `form.setValue`.
