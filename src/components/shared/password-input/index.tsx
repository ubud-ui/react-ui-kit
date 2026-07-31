import * as React from "react";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";

import { Input } from "@/components/shadcn";
import { cn } from "@/libs/utils";

export type PasswordInputProps = Omit<React.ComponentPropsWithoutRef<"input">, "type"> & {
  /** className tambahan untuk wrapper luar (className tetap ke Input-nya). */
  containerClassName?: string;
};

// Input password dengan toggle show/hide bawaan. forwardRef ke <input> supaya
// kompatibel dengan react-hook-form ({...field} / register) dan FormControl.
export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className, containerClassName, disabled, ...props }, ref) => {
    const [visible, setVisible] = React.useState(false);

    return (
      <div className={cn("relative w-full", containerClassName)}>
        <Input ref={ref} type={visible ? "text" : "password"} disabled={disabled} className={cn("pr-10", className)} {...props} />
        <button
          type="button"
          aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
          onClick={() => setVisible((prev) => !prev)}
          disabled={disabled}
          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          {visible ? <EyeSlashIcon className="size-5" /> : <EyeIcon className="size-5" />}
        </button>
      </div>
    );
  },
);
PasswordInput.displayName = "PasswordInput";
