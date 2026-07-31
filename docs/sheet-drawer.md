# Sheet, FloatingSheet & Drawer

Panel yang muncul dari sisi layar: `Sheet` (4 sisi + varian rounded), `FloatingSheet` (melayang dengan konfirmasi tutup), dan `Drawer` (panel bawah bergaya mobile, berbasis vaul).

## Import

```tsx
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  FloatingSheet,
  Sheet,
  SheetBody,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@ubud-ui/react-ui-kit";
```

## Sheet

`side`: `top` | `bottom` | `right` | `left` + varian rounded: `topRounded` | `bottomRounded` | `rightRounded` | `leftRounded`

```tsx
const [open, setOpen] = useState(false);

<Sheet open={open} onOpenChange={setOpen}>
  <SheetContent side="right" className="sm:!max-w-xl overflow-y-auto">
    <SheetHeader>
      <SheetTitle>Judul Sheet</SheetTitle>
    </SheetHeader>
    <div className="mt-6">Konten sheet di sini.</div>
  </SheetContent>
</Sheet>;
```

## FloatingSheet

Sheet melayang dengan `confirmClose`: menutup lewat overlay/Esc/tombol X memunculkan dialog konfirmasi dulu — cocok untuk form panjang agar isian tidak hilang tak sengaja. `children` berupa **render-prop**: `requestClose` = minta tutup lewat jalur konfirmasi:

```tsx
const [open, setOpen] = useState(false);

<FloatingSheet open={open} onOpenChange={setOpen} confirmClose contentClassName="sm:max-w-xl">
  {(requestClose) => (
    <>
      <SheetHeader>
        <SheetTitle>Form Contoh</SheetTitle>
      </SheetHeader>
      <SheetBody>{/* konten panjang → scroll di body */}</SheetBody>
      <SheetFooter>
        <Button variant="outline" onClick={requestClose}>
          Batal
        </Button>
        <Button onClick={() => setOpen(false)}>Simpan</Button>
      </SheetFooter>
    </>
  )}
</FloatingSheet>;
```

> Setelah submit sukses, tutup langsung dengan `setOpen(false)` (lewati konfirmasi). Tombol "Batal" pakai `requestClose` agar tetap terkonfirmasi.

## Drawer

Panel bawah bergaya mobile (vaul), bisa di-drag untuk menutup:

```tsx
<Drawer>
  <DrawerTrigger asChild>
    <Button variant="secondary">Buka Drawer</Button>
  </DrawerTrigger>
  <DrawerContent>
    <DrawerHeader>
      <DrawerTitle>Judul Drawer</DrawerTitle>
    </DrawerHeader>
    <div className="px-4">Konten drawer dari bawah layar.</div>
    <DrawerFooter>
      <DrawerClose asChild>
        <Button variant="outline">Tutup</Button>
      </DrawerClose>
    </DrawerFooter>
  </DrawerContent>
</Drawer>
```

## Kapan pakai yang mana

- **Sheet**: panel samping standar (detail, form pendek).
- **FloatingSheet**: form panjang yang butuh proteksi konfirmasi sebelum tutup.
- **Drawer**: aksi cepat di layout mobile-first.
- Modal di tengah layar → lihat [Dialog](./dialog.md).
