import { CalendarIcon, XCircleIcon } from "@heroicons/react/24/outline";
import { Button, Calendar, Popover, PopoverContent, PopoverTrigger } from "@/components/shadcn";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { MouseEvent, useEffect, useState } from "react";
import { DateRange, Matcher } from "react-day-picker";
import { cn } from "@/libs";

type DateRangePickerProps = {
  display?: "weekly" | "default";
  onSelect: (date: DateRange) => void;
  onReset?: () => void;
  value?: DateRange | undefined;
  type?: "native" | "popover";
  withTimestamp?: boolean;
  dateFormat?: string;
  placeholder?: string;
  disabled?: boolean;
  numberOfMonths?: number;
  wrapperClassNames?: string;
  calendarClassNames?: string;
  buttonClassNames?: string;
  disabledCalendar?: Matcher | Matcher[] | undefined;
};

export const DateRangePicker = ({
  display = "default",
  onSelect,
  value,
  onReset,
  type = "popover",
  withTimestamp = false,
  dateFormat = "d MMM yyyy",
  placeholder = "Pilih rentang tanggal",
  disabled,
  numberOfMonths = 2,
  wrapperClassNames,
  calendarClassNames,
  buttonClassNames,
  disabledCalendar,
}: DateRangePickerProps) => {
  const [open, setOpen] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>();

  const getDefaultMonth = () => {
    if (!value?.from) return dateRange?.from ?? new Date();
    if (typeof value?.from == "string") return new Date(value?.from as any);
    if (value?.from instanceof Date) return value?.from;

    return new Date();
  };

  // Sinkron dua arah: ikut berubah juga saat parent mengosongkan value.
  useEffect(() => {
    setDateRange(value ?? undefined);
  }, [value]);

  const handleSetTimestamp = (range: DateRange): DateRange => {
    if (range.to) {
      // A single click on one day yields the same Date instance for `from`
      // and `to`; clone before mutating so `from` stays at 00:00:00 while
      // `to` covers the whole day (23:59:59), even for a same-day range.
      const to = new Date(range.to);
      to.setHours(23);
      to.setMinutes(59);
      to.setSeconds(59);

      return { ...range, to };
    }

    return range;
  };

  const handleSelect = (val: DateRange) => {
    if (display === "weekly") {
      if (dateRange) {
        setDateRange(undefined);
      } else {
        const fromDate = val.from;
        if (fromDate) {
          // Dihitung dari tanggal terpilih, bukan dari hari ini.
          const toDate = new Date(fromDate);
          toDate.setDate(toDate.getDate() + 7);
          const range = {
            from: fromDate,
            to: toDate,
          };

          if (withTimestamp) {
            setDateRange(handleSetTimestamp(range));
            return;
          }
          setDateRange(range);
        }
      }
    } else {
      let newValue = val;
      if (withTimestamp) {
        newValue = handleSetTimestamp(val);
      }
      setDateRange(newValue);
    }
  };

  const handleSubmit = () => {
    if (dateRange) {
      onSelect(dateRange);
      setOpen(false);
    }
  };

  const handleReset = () => {
    setDateRange(undefined);
    onReset?.();
  };

  const handleClear = (event: MouseEvent<HTMLSpanElement>) => {
    event.stopPropagation();
    handleReset();
  };

  const formatRangeLabel = (range: DateRange) => {
    if (!range.from) return placeholder;
    const fromLabel = format(range.from, dateFormat, { locale: id });
    if (!range.to) return fromLabel;

    return `${fromLabel} - ${format(range.to, dateFormat, { locale: id })}`;
  };

  if (type === "native")
    return (
      <div className={cn(wrapperClassNames, "max-w-64")}>
        <Calendar
          className={cn(calendarClassNames, "w-full p-0")}
          mode="range"
          fixedWeeks
          required
          defaultMonth={getDefaultMonth()}
          selected={dateRange}
          captionLayout="dropdown"
          onSelect={handleSelect}
          disabled={disabledCalendar}
        />
        <div className="py-4 flex flex-col gap-2">
          <Button className="w-full" disabled={!dateRange} onClick={handleSubmit}>
            Simpan
          </Button>
          <Button variant="outline" className="w-full" disabled={!dateRange} onClick={handleReset}>
            Reset
          </Button>
        </div>
      </div>
    );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          disabled={disabled}
          data-empty={!dateRange}
          className={cn(
            "h-9 w-full justify-between gap-2 border-input bg-transparent px-3 text-left text-sm font-normal shadow-sm cursor-pointer hover:bg-transparent hover:text-foreground focus-visible:ring-1 focus-visible:ring-primary disabled:bg-muted disabled:text-muted-foreground data-[empty=true]:text-muted-foreground",
            buttonClassNames,
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            <CalendarIcon className="size-4 shrink-0 opacity-50" />
            <span className="truncate">{dateRange?.from ? formatRangeLabel(dateRange) : placeholder}</span>
          </span>
          {onReset && dateRange && (
            <span
              role="button"
              aria-label="Bersihkan rentang tanggal"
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
          defaultMonth={getDefaultMonth()}
          mode="range"
          fixedWeeks
          required
          numberOfMonths={numberOfMonths}
          selected={dateRange}
          captionLayout="dropdown"
          onSelect={handleSelect}
          disabled={disabledCalendar}
        />
        <div className="px-4 pb-4 flex flex-col gap-2">
          <Button className="w-full" disabled={!dateRange} onClick={handleSubmit}>
            Simpan
          </Button>
          <Button variant="outline" className="w-full" disabled={!dateRange} onClick={handleReset}>
            Reset
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};
