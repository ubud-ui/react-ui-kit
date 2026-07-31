import { PropsWithChildren } from "react";

import {
  Button,
  ButtonProps,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn";

export type ConfirmationDialogProps = {
  open: boolean;
  title?: string;
  description?: string;
  loading?: boolean;
  confirmLabel?: string;
  cancelLabel?: string;
  buttonVariant?: ButtonProps["variant"];
  onOpenChange?(open: boolean): void;
  onConfirmed?(): void;
} & PropsWithChildren;

// Dialog konfirmasi standar untuk aksi yang butuh persetujuan user
// (hapus data, tutup form, dsb). children opsional untuk DialogTrigger.
export const ConfirmationDialog = ({
  open,
  title = "Konfirmasi",
  description = "Aksi ini bersifat permanen. Apakah Anda yakin untuk melanjutkan aksi ini?",
  loading,
  confirmLabel = "Lanjutkan",
  cancelLabel = "Batalkan",
  buttonVariant = "default",
  onOpenChange,
  onConfirmed,
  children,
}: ConfirmationDialogProps) => {
  const handleConfirmClick = () => {
    if (onConfirmed) {
      onConfirmed();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {children}
      <DialogContent className="sm:max-w-[350px] rounded-xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <DialogFooter className="mt-8">
          <DialogClose asChild>
            <Button variant="outline" disabled={loading}>
              {cancelLabel}
            </Button>
          </DialogClose>
          <Button type="submit" variant={buttonVariant} disabled={loading} onClick={handleConfirmClick}>
            {loading ? "Memproses..." : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
