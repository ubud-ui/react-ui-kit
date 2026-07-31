# Dialog & AlertDialog

Modal dialog standar, dialog dengan body scrollable, dialog konfirmasi siap pakai, dan AlertDialog.

## Import

```tsx
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  ConfirmationDialog,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@ubud-ui/react-ui-kit";
```

## Dialog

`DialogBody` opsional — konten panjang discroll di body, sementara header & footer tetap terlihat:

```tsx
<Dialog>
  <DialogTrigger asChild>
    <Button variant="outline">Buka Dialog</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Judul</DialogTitle>
      <DialogDescription>Deskripsi singkat.</DialogDescription>
    </DialogHeader>
    <DialogBody>Konten panjang di sini…</DialogBody>
    <DialogFooter>
      <Button>Simpan</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

Untuk kontrol dari luar, pakai `open` + `onOpenChange` pada `Dialog` (tanpa `DialogTrigger`).

## ConfirmationDialog

Dialog konfirmasi siap pakai — controlled, cocok untuk aksi destructive. `buttonVariant` mengatur varian tombol konfirmasinya:

```tsx
const [open, setOpen] = useState(false);

<ConfirmationDialog
  open={open}
  onOpenChange={setOpen}
  buttonVariant="destructive"
  onConfirmed={() => {
    setOpen(false);
    deleteItem();
  }}
>
  <DialogTrigger asChild>
    <Button variant="outline">Hapus</Button>
  </DialogTrigger>
</ConfirmationDialog>;
```

## AlertDialog

Komposisi manual ala shadcn bila butuh kontrol penuh atas isi konfirmasi:

```tsx
<AlertDialog>
  <AlertDialogTrigger asChild>
    <Button variant="destructive">Hapus Data</Button>
  </AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Yakin ingin menghapus?</AlertDialogTitle>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Batal</AlertDialogCancel>
      <AlertDialogAction onClick={deleteItem}>Ya, hapus</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

## Kapan pakai yang mana

- **Dialog**: form/konten interaktif di modal.
- **ConfirmationDialog**: konfirmasi cepat dengan teks standar.
- **AlertDialog**: konfirmasi dengan isi custom; tidak bisa ditutup dengan klik overlay (sesuai semantik Radix).
- Panel dari sisi layar → lihat [Sheet & Drawer](./sheet-drawer.md).
