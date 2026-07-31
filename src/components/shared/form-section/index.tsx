import { cn } from "@/libs/utils";
import { ReactNode } from "react";

export type FormSectionProps = {
  /** Icon section (mis. heroicons size-5) — tampil dalam kotak primary lembut. */
  icon?: ReactNode;
  title: string;
  description?: string;
  className?: string;
  /** Override styling area field (default: space-y-5 + indent sejajar judul saat ada icon). */
  contentClassName?: string;
  children: ReactNode;
};

/**
 * FormSection — pengelompokan visual field form dengan icon, judul, dan
 * deskripsi. Field di dalamnya otomatis di-indent sejajar judul (saat ada
 * icon) supaya struktur form panjang tetap mudah dipindai.
 */
export const FormSection = ({ icon, title, description, className, contentClassName, children }: FormSectionProps) => (
  <div className={cn("space-y-4", className)}>
    <div className="flex items-start gap-3">
      {icon && <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary">{icon}</div>}
      <div className="min-w-0">
        <h3 className="text-sm font-semibold">{title}</h3>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
    </div>
    <div className={cn("space-y-5", icon && "sm:pl-12", contentClassName)}>{children}</div>
  </div>
);
