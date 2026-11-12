import { CalendarIcon, XCircleIcon } from "@heroicons/react/24/outline";
import { Button, Calendar, Popover, PopoverContent, PopoverTrigger } from "@/components/shadcn";
import { format } from "date-fns";
import { MouseEvent, useEffect, useState } from "react";
import { id } from "date-fns/locale";
import { cn } from "@/libs";
import { Matcher } from "react-day-picker";

type DatePickerProps = {
  type?: "native" | "popover";
  onSelect: (date: Date) => void;
  value?: Date | undefined;
  dateFormat?: string;
  placeholder?: string;
  disabled?: boolean;
  onClear?: () => void;
  wrapperClassNames?: string;
  calendarClassNames?: string;
  buttonClassNames?: string;
  disabledCalendar?: Matcher | Matcher[] | undefined;
  /**
   * Lower bound for the calendar navigation and the year dropdown. Defaults to
   * react-day-picker's own range (100 years back) when omitted.
   */
  startMonth?: Date;
  /**
   * Upper bound for the calendar navigation and the year dropdown. Without it
   * react-day-picker caps the year list at the current year, so future dates
   * (e.g. a permit expiry) can't be picked. Pass a date to open it up.
   */
  endMonth?: Date;
};

export const DatePicker = ({
  onSelect,
  value,
  dateFormat = "PPP",
  placeholder = "Pilih tanggal",
  disabled,
  onClear,
  type = "popover",
  wrapperClassNames,
  calendarClassNames,
  buttonClassNames,
  disabledCalendar,
  startMonth,
  endMonth,
}: DatePickerProps) => {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<Date>();

  const getDefaultMonth = () => {
    if (!value) return date ?? new Date();
    if (typeof value == "string") return new Date(value as any);
    if (value instanceof Date) return value;

    return new Date();
  };

  // Sinkron dua arah: ikut berubah juga saat parent mengosongkan value.
  useEffect(() => {
    setDate(value ?? undefined);
  }, [value]);

  const handleSelect = (val: Date) => {
    setDate(val);
    setOpen(false);
    onSelect(val);
  };

  const handleClear = (event: MouseEvent<HTMLSpanElement>) => {
    event.stopPropagation();
    setDate(undefined);
    onClear?.();
  };

  if (type === "native")
    return (
      <div className={cn(wrapperClassNames, "max-w-64")}>
        <Calendar
          className={cn(calendarClassNames, "w-full p-0")}
          mode="single"
          required
          defaultMonth={getDefaultMonth()}
          selected={date}
          captionLayout="dropdown"
          onSelect={handleSelect}
          disabled={disabledCalendar}
          startMonth={startMonth}
          endMonth={endMonth}
        />
      </div>
    );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          disabled={disabled}
          data-empty={!date}
          className={cn(
            "h-9 w-full justify-between gap-2 border-input bg-transparent px-3 text-left text-sm font-normal shadow-sm cursor-pointer hover:bg-transparent hover:text-foreground focus-visible:ring-1 focus-visible:ring-primary disabled:bg-muted disabled:text-muted-foreground data-[empty=true]:text-muted-foreground",
            buttonClassNames,
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            <CalendarIcon className="size-4 shrink-0 opacity-50" />
            <span className="truncate">{date ? format(date, dateFormat, { locale: id }) : placeholder}</span>
          </span>
          {onClear && date && (
            <span
              role="button"
              aria-label="Bersihkan tanggal"
              className="flex shrink-0 cursor-pointer items-center opacity-50 transition-opacity hover:opacity-100"
              onClick={handleClear}
            >
              <XCircleIcon className="size-4" />
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className={cn(wrapperClassNames, "w-auto p-0 overflow-hidden pointer-events-auto")}>
        <Calendar
          className={cn(calendarClassNames)}
          mode="single"
          required
          defaultMonth={getDefaultMonth()}
          selected={date}
          captionLayout="dropdown"
          onSelect={handleSelect}
          disabled={disabledCalendar}
          startMonth={startMonth}
          endMonth={endMonth}
        />
      </PopoverContent>
    </Popover>
  );
};
