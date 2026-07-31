import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/libs/utils";

const badgeVariants = cva(
  "inline-flex items-center border px-2.5 py-0.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
  {
    variants: {
      variant: {
        // Solid
        default: "border-transparent bg-primary text-primary-foreground shadow hover:bg-primary-400",
        secondary: "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary-400",
        tertiary: "border-transparent bg-tertiary text-tertiary-foreground hover:bg-tertiary-400",
        destructive: "border-transparent bg-destructive text-destructive-foreground shadow hover:bg-destructive/80",
        // Soft tinted pakai scale semantic — otomatis menyesuaikan dark mode
        // karena scale-nya mirror (50 jadi paling gelap).
        info: "border-primary-200 bg-primary-50 text-primary-700",
        success: "border-success-200 bg-success-50 text-success-700",
        warning: "border-warning-200 bg-warning-50 text-warning-700",
        danger: "border-danger-200 bg-danger-50 text-danger-700",
        orange: "border-orange-200 bg-orange-50 text-orange-700",
        purple: "border-purple-200 bg-purple-50 text-purple-700",
        gray: "border-gray-200 bg-gray-100 text-gray-700",
        outline: "text-foreground",
      },
      shape: {
        default: "rounded-sm",
        pill: "rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      shape: "pill",
    },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, shape, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant, shape }), className)} {...props} />;
}

export { Badge, badgeVariants };
