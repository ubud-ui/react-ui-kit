import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/libs/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow hover:bg-primary-400 active:bg-primary-600",
        secondary: "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary-400 active:bg-secondary-600",
        tertiary: "bg-tertiary text-tertiary-foreground shadow-sm hover:bg-tertiary-400 active:bg-tertiary-600",
        success: "bg-success text-success-foreground shadow-sm hover:bg-success-500 active:bg-success-700",
        warning: "bg-warning text-warning-foreground shadow-sm hover:bg-warning-400 active:bg-warning-600",
        danger: "bg-danger text-danger-foreground shadow-sm hover:bg-danger-400 active:bg-danger-600",
        destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline: "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3 text-sm",
        lg: "h-12 rounded-md px-8",
        icon: "h-10 w-10",
        // Tanpa tinggi/padding — untuk link/action inline di dalam paragraf
        // atau div supaya rata dengan teks di sekitarnya (biasanya dipakai
        // bersama variant "link" atau "ghost").
        none: "h-auto p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
});
Button.displayName = "Button";

export { Button, buttonVariants };
