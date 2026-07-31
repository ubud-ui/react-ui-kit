import type { HTMLAttributes } from "react";

import { Skeleton } from "@/components/shadcn/skeleton";
import { cn } from "@/libs/utils";

export type SkeletonLoaderVariant = "text" | "profile" | "card" | "table" | "form";

export interface SkeletonLoaderProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Pola placeholder siap pakai:
   * - "text": baris-baris paragraf (baris terakhir lebih pendek)
   * - "profile": avatar bulat + nama & subtitle
   * - "card": thumbnail + judul + baris teks
   * - "table": baris tabel dengan beberapa kolom
   * - "form": pasangan label + input
   */
  variant?: SkeletonLoaderVariant;
  /** Jumlah pengulangan unit (baris text/table, item card, field form). */
  count?: number;
}

const TextRows = ({ count }: { count: number }) => (
  <div className="flex flex-col gap-2.5">
    {Array.from({ length: count }).map((_, index) => (
      <Skeleton key={index} className={cn("h-4", index === count - 1 ? "w-2/3" : "w-full")} />
    ))}
  </div>
);

const ProfileRow = () => (
  <div className="flex items-center gap-3">
    <Skeleton className="size-12 shrink-0 rounded-full" />
    <div className="flex w-full flex-col gap-2">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-3 w-1/4" />
    </div>
  </div>
);

const CardBlock = () => (
  <div className="flex w-full flex-col gap-3 rounded-xl border border-border p-4">
    <Skeleton className="h-32 w-full rounded-lg" />
    <Skeleton className="h-4 w-3/4" />
    <Skeleton className="h-3 w-1/2" />
  </div>
);

const TableRow = () => (
  <div className="flex items-center gap-4">
    <Skeleton className="h-4 w-[10%]" />
    <Skeleton className="h-4 w-[30%]" />
    <Skeleton className="h-4 w-[25%]" />
    <Skeleton className="h-4 w-[20%]" />
    <Skeleton className="h-8 w-[15%] rounded-lg" />
  </div>
);

const FormField = () => (
  <div className="flex flex-col gap-2">
    <Skeleton className="h-3.5 w-28" />
    <Skeleton className="h-10 w-full rounded-lg" />
  </div>
);

/**
 * Placeholder loading siap pakai berbasis Skeleton — untuk state loading
 * konten (list, detail, tabel, form) tanpa merakit Skeleton satu per satu.
 * Butuh pola custom? Tetap pakai komponen Skeleton dasar langsung.
 */
export const SkeletonLoader = ({ variant = "text", count, className, ...props }: SkeletonLoaderProps) => {
  const total = count ?? (variant === "text" ? 3 : variant === "table" ? 5 : variant === "form" ? 4 : variant === "card" ? 2 : 1);

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(variant === "card" ? "grid gap-4 sm:grid-cols-2" : "flex flex-col gap-4", className)}
      {...props}
    >
      {variant === "text" ? (
        <TextRows count={total} />
      ) : (
        Array.from({ length: total }).map((_, index) => {
          if (variant === "profile") return <ProfileRow key={index} />;
          if (variant === "card") return <CardBlock key={index} />;
          if (variant === "table") return <TableRow key={index} />;
          return <FormField key={index} />;
        })
      )}
      <span className="sr-only">Memuat konten...</span>
    </div>
  );
};
