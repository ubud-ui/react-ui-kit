import { clsx, type ClassValue } from "clsx";
import { toast } from "sonner";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(val: number | string, opts: Intl.NumberFormatOptions & { scale?: number } = { scale: 2 }): string {
  let value = 0;
  const fractionLen = val?.toString().split(".")[1]?.length || 0; // used for string val

  if (typeof val === "string") {
    value = parseFloat(val);
  }

  if (typeof val === "number") {
    value = val / 10 ** (opts?.scale || 0);
  }

  return Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: fractionLen || opts?.scale || 0,
    ...opts,
  }).format(value);
}

export function isObjectValuesEmpty(obj: any): boolean {
  return (
    !obj ||
    !Object.keys(obj).some((item: any) => {
      if (Array.isArray(obj[item])) {
        return obj[item] && obj[item].length > 0 && obj[item].some((it) => !!it);
      }

      return !!obj[item];
    })
  );
}

export function handleCopyClipboard(text: string, callback?: () => void): void {
  navigator.clipboard.writeText(text);

  toast.success("Berhasil salin ke clipboard", {
    description: "Berhasil menyalin: " + text,
    action: {
      label: "Tutup",
      onClick: () => callback,
    },
  });
}
