import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { CheckCircleIcon, ExclamationTriangleIcon, InformationCircleIcon, XCircleIcon, XMarkIcon } from "@heroicons/react/24/outline";

import { cn } from "@/libs/utils";

const alertVariants = cva("relative w-full rounded-lg border px-4 py-3 text-base", {
  variants: {
    variant: {
      default: "bg-background text-foreground",
      // Varian soft tinted pakai scale semantic — otomatis menyesuaikan dark
      // mode karena scale-nya mirror (50 jadi paling gelap).
      info: "border-primary-200 bg-primary-50 text-primary-700",
      success: "border-success-200 bg-success-50 text-success-700",
      warning: "border-warning-200 bg-warning-50 text-warning-700",
      danger: "border-danger-200 bg-danger-50 text-danger-700",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

const alertIconVariants = cva("size-5 shrink-0 [&>svg]:size-full", {
  variants: {
    variant: {
      default: "text-foreground",
      info: "text-primary-500",
      success: "text-success-600",
      warning: "text-warning-500",
      danger: "text-danger-500",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

// Icon default per varian; bisa diganti lewat prop icon atau disembunyikan
// dengan hideIcon.
const defaultAlertIcons: Partial<Record<NonNullable<VariantProps<typeof alertVariants>["variant"]>, React.ElementType>> = {
  info: InformationCircleIcon,
  success: CheckCircleIcon,
  warning: ExclamationTriangleIcon,
  danger: XCircleIcon,
};

interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">, VariantProps<typeof alertVariants> {
  /** Shortcut judul — alternatif dari menyusun <AlertTitle> manual. */
  title?: React.ReactNode;
  /** Shortcut isi pesan — alternatif dari menyusun <AlertDescription> manual. */
  description?: React.ReactNode;
  /** Icon custom menggantikan icon default varian. */
  icon?: React.ReactNode;
  hideIcon?: boolean;
  /** Jika diisi, alert menampilkan tombol X dan memanggil callback ini. */
  onClose?: () => void;
}

const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant, title, description, icon, hideIcon, onClose, children, ...props }, ref) => {
    const DefaultIcon = variant ? defaultAlertIcons[variant] : undefined;
    const iconNode = !hideIcon && (icon ?? (DefaultIcon ? <DefaultIcon /> : null));

    return (
      <div ref={ref} role="alert" className={cn(alertVariants({ variant }), onClose && "pr-10", className)} {...props}>
        {onClose && (
          <button
            type="button"
            aria-label="Tutup"
            onClick={onClose}
            className="absolute right-3 top-3 rounded-sm opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus-visible:ring-1 focus-visible:ring-primary"
          >
            <XMarkIcon className="size-4" />
          </button>
        )}
        <div className="flex gap-3">
          {/* mt-0.5 menyejajarkan icon 20px dengan baris pertama title/teks */}
          {iconNode && <span className={cn(alertIconVariants({ variant }), "mt-0.5")}>{iconNode}</span>}
          <div className="min-w-0 flex-1 space-y-1">
            {title && <AlertTitle>{title}</AlertTitle>}
            {description && <AlertDescription>{description}</AlertDescription>}
            {children}
          </div>
        </div>
      </div>
    );
  },
);
Alert.displayName = "Alert";

const AlertTitle = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLHeadingElement>>(({ className, ...props }, ref) => (
  <h5 ref={ref} className={cn("font-semibold leading-6 tracking-tight", className)} {...props} />
));
AlertTitle.displayName = "AlertTitle";

const AlertDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn("text-sm leading-relaxed [&_p]:leading-relaxed", className)} {...props} />,
);
AlertDescription.displayName = "AlertDescription";

export { Alert, AlertTitle, AlertDescription, alertVariants };
