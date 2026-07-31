import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
  ConfirmationDialog,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components";
import { useState } from "react";
import { toast } from "sonner";
import { Row, Section } from "../../shared/section";
import { CodeSnippet, UsageDocs } from "../../shared/usage-docs";

export const DialogsSection = () => {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <Section id="dialogs" title="Dialog & AlertDialog" description="Dialog standar, body scrollable, konfirmasi, dan AlertDialog.">
      <Row>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">Buka Dialog</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Judul Dialog</DialogTitle>
              <DialogDescription>Contoh dialog standar dari ui-kit.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button>Simpan</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">Dialog Scrollable</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Syarat & Ketentuan</DialogTitle>
              <DialogDescription>Konten panjang discroll di body, header & footer tetap terlihat.</DialogDescription>
            </DialogHeader>
            <DialogBody className="space-y-4 text-sm text-muted-foreground">
              {Array.from({ length: 16 }).map((_, i) => (
                <p key={i}>
                  {i + 1}. Lorem ipsum dolor sit amet consectetur adipisicing elit. Nemo nesciunt, delectus quo, aperiam at placeat nisi
                  accusantium laboriosam adipisci beatae reiciendis.
                </p>
              ))}
            </DialogBody>
            <DialogFooter>
              <Button>Setuju</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <ConfirmationDialog
          open={confirmOpen}
          buttonVariant="destructive"
          onOpenChange={setConfirmOpen}
          onConfirmed={() => {
            setConfirmOpen(false);
            toast.success("Aksi dikonfirmasi");
          }}
        >
          <DialogTrigger asChild>
            <Button variant="outline">Confirmation Dialog</Button>
          </DialogTrigger>
        </ConfirmationDialog>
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
              <AlertDialogAction>Ya, hapus</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Row>
      <UsageDocs>
        <CodeSnippet
          title="Dialog"
          code={`
import {
  Button, Dialog, DialogBody, DialogContent, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@ubud-ui/react-ui-kit";

<Dialog>
  <DialogTrigger asChild>
    <Button variant="outline">Buka Dialog</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Judul</DialogTitle>
      <DialogDescription>Deskripsi singkat.</DialogDescription>
    </DialogHeader>
    {/* DialogBody opsional — konten panjang discroll, header/footer tetap */}
    <DialogBody>Konten panjang di sini…</DialogBody>
    <DialogFooter>
      <Button>Simpan</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
`}
        />
        <CodeSnippet
          title="ConfirmationDialog & AlertDialog"
          code={`
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
  ConfirmationDialog, DialogTrigger,
} from "@ubud-ui/react-ui-kit";

// ConfirmationDialog — controlled, cocok untuk konfirmasi aksi destructive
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
</ConfirmationDialog>

// AlertDialog — komposisi manual ala shadcn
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
`}
        />
      </UsageDocs>
    </Section>
  );
};
