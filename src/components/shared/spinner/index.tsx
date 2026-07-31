import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";

import { cn } from "@/libs/utils";

const spinnerVariants = cva("inline-block shrink-0 animate-spin rounded-full border-current border-t-transparent text-primary", {
  variants: {
    size: {
      sm: "size-4 border-2",
      default: "size-6 border-2",
      lg: "size-8 border-[3px]",
      xl: "size-12 border-4",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

export interface SpinnerProps extends HTMLAttributes<HTMLDivElement>, VariantProps<typeof spinnerVariants> {
  /** Teks pendamping di samping spinner, mis. "Memuat data...". */
  label?: string;
  /**
   * Center-kan spinner memenuhi layar (fallback loading halaman/route).
   * Default true — sama dengan perilaku Spinner versi lama. Set false untuk
   * pemakaian inline (di dalam button, card, baris tabel, dsb).
   */
  fullPage?: boolean;
}

export const Spinner = ({ size, label, fullPage = true, className, ...props }: SpinnerProps) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex items-center justify-center gap-3", fullPage && "h-screen -mt-16 w-full", className)}
      {...props}
    >
      <span className={cn(spinnerVariants({ size }))} />
      {label ? <span className="text-sm text-muted-foreground">{label}</span> : <span className="sr-only">Memuat...</span>}
    </div>
  );
};
