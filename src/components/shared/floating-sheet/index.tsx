import { ReactNode, useState } from "react";

import { Sheet, SheetContent } from "@/components/shadcn";
import { cn } from "@/libs/utils";

import { ConfirmationDialog } from "../confirmation-dialog";

// Class untuk SheetContent kanan supaya slideover tampil sebagai floating
// rounded card dengan jarak kecil dari tepi viewport, bukan panel kotak
// full-height. Diletakkan SETELAH class usage-specific agar override
// inset/height/rounding-nya menang di tailwind-merge.
export const floatingSheetClass = "inset-y-2 right-2 h-auto max-w-[calc(100vw-1rem)] rounded-2xl border shadow-2xl overflow-hidden";

// Class pasangan untuk tombol close bawaan SheetContent (closeClassName):
// mengubah X polos jadi tombol ghost bundar dengan border dan hover feedback.
// Override data-[state=open] diperlukan karena SheetContent memberi
// bg-secondary ke tombol close saat sheet terbuka.
export const floatingSheetCloseClass =
  "right-4 top-4 z-30 flex size-8 items-center justify-center rounded-full border border-border bg-background/80 text-muted-foreground opacity-100 shadow-sm backdrop-blur transition-colors hover:bg-accent hover:text-foreground focus:ring-offset-1 data-[state=open]:bg-background/80 data-[state=open]:hover:bg-accent";

// Icon sedikit lebih besar menyesuaikan hit area bundar yang lebih lega.
export const floatingSheetCloseIconClass = "size-4";

export type FloatingSheetProps = {
  open: boolean;
  onOpenChange(open: boolean): void;
  /** Intercept overlay/Esc/tombol X dengan dialog konfirmasi sebelum menutup. */
  confirmClose?: boolean;
  confirmDescription?: string;
  /** className tambahan untuk SheetContent, mis. lebar: "sm:max-w-xl". */
  contentClassName?: string;
  /**
   * children bisa berupa function untuk menerima requestClose — dipakai tombol
   * "Batal" di dalam form supaya lewat alur konfirmasi yang sama.
   */
  children: ReactNode | ((requestClose: () => void) => ReactNode);
};

// Sheet kanan bergaya floating card. Dengan confirmClose, penutupan lewat
// overlay/Esc/X tidak langsung menutup tapi memunculkan konfirmasi dulu —
// cocok untuk form yang datanya bisa hilang kalau tertutup tak sengaja.
// Penutupan programatik (misal setelah submit sukses) tetap instan karena
// parent memanggil onOpenChange langsung, bukan lewat handler Sheet.
export const FloatingSheet = ({ open, onOpenChange, confirmClose, confirmDescription, contentClassName, children }: FloatingSheetProps) => {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const requestClose = () => {
    if (confirmClose) {
      setConfirmOpen(true);
    } else {
      onOpenChange(false);
    }
  };

  const handleSheetOpenChange = (next: boolean) => {
    if (!next) {
      // User dismiss (overlay/Esc/X) — lewat requestClose dulu.
      requestClose();
      return;
    }
    onOpenChange(next);
  };

  return (
    <>
      <Sheet open={open} onOpenChange={handleSheetOpenChange}>
        <SheetContent
          side="right"
          className={cn(contentClassName, floatingSheetClass)}
          closeClassName={floatingSheetCloseClass}
          closeIconClassName={floatingSheetCloseIconClass}
        >
          {typeof children === "function" ? children(requestClose) : children}
        </SheetContent>
      </Sheet>
      <ConfirmationDialog
        open={confirmOpen}
        description={confirmDescription ?? "Data yang sudah diisi pada form ini akan hilang. Yakin ingin menutup?"}
        buttonVariant="destructive"
        onOpenChange={setConfirmOpen}
        onConfirmed={() => {
          setConfirmOpen(false);
          onOpenChange(false);
        }}
      />
    </>
  );
};
