import { cn } from "@/libs/utils";

export type BigRadioOption = {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
};

export type BigRadioProps = {
  options: BigRadioOption[];
  value?: string | null;
  onChange: (value: string) => void;
  /** Number of grid columns (default 2). */
  columns?: 1 | 2 | 3 | 4;
  disabled?: boolean;
  className?: string;
};

/**
 * Card-style radio group — each option renders as a selectable card with a
 * radio indicator, a bold label, and an optional description line.
 * Fully controlled: pass `value` + `onChange`.
 */
export const BigRadio = ({ options, value, onChange, columns = 2, disabled = false, className }: BigRadioProps) => {
  const gridCols = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
  }[columns];

  return (
    <div role="radiogroup" className={cn("grid gap-3", gridCols, className)}>
      {options.map((option) => {
        const active = value === option.value;
        const isDisabled = disabled || option.disabled;

        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={isDisabled}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex items-center gap-3 rounded-lg border px-4 py-3 text-left transition-colors cursor-pointer",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
              active
                ? "border-primary bg-primary/5 ring-1 ring-primary"
                : "border-input hover:border-muted-foreground/40 hover:bg-muted/50",
              isDisabled && "cursor-not-allowed opacity-50 hover:border-input hover:bg-transparent",
            )}
          >
            {/* Radio indicator */}
            <span
              className={cn(
                "flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors",
                active ? "border-primary" : "border-muted-foreground/50",
              )}
            >
              {active && <span className="size-2 rounded-full bg-primary" />}
            </span>

            {/* Label + description */}
            <span className="min-w-0">
              <span className={cn("block text-sm font-semibold", active ? "text-primary" : "text-foreground")}>{option.label}</span>
              {option.description && <span className="mt-0.5 block text-xs text-muted-foreground">{option.description}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
};
