import * as React from "react";
import { NumericFormat } from "react-number-format";

import { cn } from "@/libs/utils";

const CurrencyInput = React.forwardRef<
  HTMLInputElement,
  Pick<React.ComponentProps<"input">, "placeholder" | "value" | "onChange" | "className" | "disabled"> & {
    scale?: number;
    symbol?: string;
    symbolClassName?: string;
    inputClassName?: string;
  }
>(({ className, scale = 2, symbol = "Rp", symbolClassName, inputClassName, ...props }, ref) => {
  return (
    <div
      className={cn(
        "overflow-hidden flex h-10 w-full rounded-md border border-input bg-transparent text-base shadow-sm transition-colors placeholder:text-muted-foreground focus-within:border-primary has-[:disabled]:cursor-not-allowed has-[:disabled]:bg-muted has-[:disabled]:text-muted-foreground has-[:invalid]:border-red-500 has-[:invalid]:text-red-500",
        className,
      )}
    >
      {symbol && <div className={cn("py-auto pl-3 pr-2 flex justify-center items-center", symbolClassName)}>{symbol}</div>}
      <NumericFormat
        type="tel"
        getInputRef={ref}
        className={cn(
          "w-full bg-transparent text-foreground outline-none pr-3 placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:bg-transparent disabled:text-muted-foreground",
          inputClassName,
        )}
        disabled={props.disabled}
        thousandSeparator="."
        decimalSeparator=","
        fixedDecimalScale
        decimalScale={scale}
        defaultValue={props.value as any}
        value={props.value as any}
        placeholder={props.placeholder || "Masukkan nominal uang"}
        onValueChange={(values) => {
          props.onChange?.({
            target: {
              value: values.value,
            },
          } as React.ChangeEvent<HTMLInputElement>);
        }}
      />
    </div>
  );
});
CurrencyInput.displayName = "CurrencyInput";

export { CurrencyInput };
