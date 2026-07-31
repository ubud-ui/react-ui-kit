# Toast (Sonner)

Notifikasi toast berbasis [sonner](https://sonner.emilkowal.ski/) dengan styling & ikon ui-kit.

## Setup

Mount `Toaster` **sekali** di root aplikasi — komponen `Toaster` dari ui-kit sudah membawa styling & ikon success/error/warning/info yang konsisten:

```tsx
import { Toaster } from "@ubud-ui/react-ui-kit";

const App = () => (
  <>
    <MyRoutes />
    <Toaster />
  </>
);
```

## Pemakaian

Panggil `toast` dari mana saja — import langsung dari `"sonner"`:

```tsx
import { toast } from "sonner";

toast.success("Berhasil!", { description: "Data tersimpan." });
toast.error("Gagal!", { description: "Terjadi kesalahan server." });
toast.warning("Perhatian", { description: "Sesi hampir berakhir." });
toast.info("Info", { description: "Contoh toast informasi." });
```

## Catatan

- Argumen pertama = judul; `description` opsional untuk detail.
- API sonner lain (promise, action, duration, dsb.) tetap tersedia — lihat dokumentasi sonner.
- Jangan mount lebih dari satu `Toaster`; toast dobel biasanya gejala Toaster dimount di beberapa layout.
