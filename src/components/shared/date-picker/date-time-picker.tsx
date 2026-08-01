import { Button, ButtonProps, Calendar, Popover, PopoverContent, PopoverTrigger } from "@/components/shadcn";
import { cn } from "@/libs";
import { CalendarIcon, ClockIcon, XCircleIcon } from "@heroicons/react/24/outline";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { KeyboardEvent, MouseEvent, useEffect, useRef, useState } from "react";
import { Matcher } from "react-day-picker";

type TimeSegment = "hours" | "minutes" | "seconds";

const SEGMENT_MAX: Record<TimeSegment, number> = { hours: 23, minutes: 59, seconds: 59 };
const SEGMENT_PLACEHOLDER: Record<TimeSegment, string> = { hours: "HH", minutes: "MM", seconds: "SS" };

const pad = (n: number) => String(n).padStart(2, "0");

const getDateSegment = (date: Date | undefined, segment: TimeSegment) => {
  if (!date) return "";
  if (segment === "hours") return pad(date.getHours());
  if (segment === "minutes") return pad(date.getMinutes());
  return pad(date.getSeconds());
};

type TimeFieldProps = {
  date: Date | undefined;
  showSeconds: boolean;
  onChange: (date: Date) => void;
};

/**
 * Segmented HH : MM : SS time input — replaces the native <input type="time">
 * for a predictable UX: type two digits to auto-advance, ArrowUp/ArrowDown to
 * step values, Backspace on an empty segment to move back, and pasting or
 * typing a full "HH:mm:ss" string fills all segments at once.
 */
const TimeField = ({ date, showSeconds, onChange }: TimeFieldProps) => {
  const hoursRef = useRef<HTMLInputElement>(null);
  const minutesRef = useRef<HTMLInputElement>(null);
  const secondsRef = useRef<HTMLInputElement>(null);

  const getSegmentRef = (segment: TimeSegment) => {
    if (segment === "hours") return hoursRef;
    if (segment === "minutes") return minutesRef;
    return secondsRef;
  };
  const order: TimeSegment[] = showSeconds ? ["hours", "minutes", "seconds"] : ["hours", "minutes"];

  // Draft strings allow partial typing (e.g. "0" before "05") without the
  // parent date overwriting the input mid-keystroke.
  const [drafts, setDrafts] = useState<Record<TimeSegment, string>>({
    hours: getDateSegment(date, "hours"),
    minutes: getDateSegment(date, "minutes"),
    seconds: getDateSegment(date, "seconds"),
  });

  // Sync drafts whenever the date changes from the outside (calendar pick,
  // clear, value prop update, …).
  useEffect(() => {
    setDrafts({
      hours: getDateSegment(date, "hours"),
      minutes: getDateSegment(date, "minutes"),
      seconds: getDateSegment(date, "seconds"),
    });
  }, [date]);

  const focusSegment = (segment: TimeSegment) => getSegmentRef(segment).current?.focus();

  const focusSibling = (segment: TimeSegment, direction: 1 | -1) => {
    const index = order.indexOf(segment) + direction;
    const target = order[index];
    if (target) focusSegment(target);
  };

  /** Clamp + apply a segment value onto the current (or today's) date. */
  const commit = (segment: TimeSegment, rawValue: string) => {
    const numeric = Math.min(Math.max(parseInt(rawValue || "0", 10) || 0, 0), SEGMENT_MAX[segment]);
    // Start from midnight when no date is selected yet so untouched segments
    // don't inherit the current wall-clock time.
    const base = date ? new Date(date) : new Date(new Date().setHours(0, 0, 0, 0));
    if (segment === "hours") base.setHours(numeric);
    else if (segment === "minutes") base.setMinutes(numeric);
    else base.setSeconds(numeric);

    setDrafts((prev) => ({ ...prev, [segment]: pad(numeric) }));
    onChange(base);
  };

  const handleChange = (segment: TimeSegment, value: string) => {
    // Support pasting a full "14:30:00" string into the first segment.
    const pasted = value.match(/^(\d{1,2})[:\s](\d{1,2})(?:[:\s](\d{1,2}))?$/);
    if (pasted) {
      const [, h, m, s] = pasted;
      const hours = Math.min(parseInt(h, 10), SEGMENT_MAX.hours);
      const minutes = Math.min(parseInt(m, 10), SEGMENT_MAX.minutes);
      const seconds = Math.min(parseInt(s ?? "0", 10), SEGMENT_MAX.seconds);
      const base = date ? new Date(date) : new Date(new Date().setHours(0, 0, 0, 0));
      base.setHours(hours, minutes, seconds);
      setDrafts((prev) => ({ ...prev, hours: pad(hours), minutes: pad(minutes), seconds: pad(seconds) }));
      onChange(base);
      // Defer focus so blur doesn't read stale draft state from the closure.
      setTimeout(() => focusSegment(showSeconds ? "seconds" : "minutes"), 0);
      return;
    }

    const digits = value.replace(/\D/g, "").slice(-2);
    setDrafts((prev) => ({ ...prev, [segment]: digits }));

    // Two digits → value is complete: commit and move to the next segment.
    if (digits.length === 2) {
      commit(segment, digits);
      // Defer focus move — calling .focus() synchronously triggers blur on
      // this segment, and the blur handler would read the stale (pre-commit)
      // draft value from the closure, overwriting the correct committed value.
      setTimeout(() => focusSibling(segment, 1), 0);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>, segment: TimeSegment) => {
    switch (event.key) {
      case "ArrowUp":
      case "ArrowDown": {
        event.preventDefault();
        const current = parseInt(drafts[segment] || "0", 10) || 0;
        const span = SEGMENT_MAX[segment] + 1;
        const next = event.key === "ArrowUp" ? (current + 1) % span : (current - 1 + span) % span;
        commit(segment, String(next));
        break;
      }
      case "ArrowLeft":
        event.preventDefault();
        focusSibling(segment, -1);
        break;
      case "ArrowRight":
        event.preventDefault();
        focusSibling(segment, 1);
        break;
      case "Backspace":
        // Empty segment → step back so the previous value can be edited.
        if (!drafts[segment]) focusSibling(segment, -1);
        break;
    }
  };

  const handleBlur = (segment: TimeSegment) => {
    // Commit partial input (e.g. "9" → 09) when leaving a segment.
    if (drafts[segment]) commit(segment, drafts[segment]);
  };

  const segmentInput = (segment: TimeSegment) => (
    <input
      ref={getSegmentRef(segment)}
      value={drafts[segment]}
      onChange={(e) => handleChange(segment, e.target.value)}
      onKeyDown={(e) => handleKeyDown(e, segment)}
      onBlur={() => handleBlur(segment)}
      onFocus={(e) => e.target.select()}
      placeholder={SEGMENT_PLACEHOLDER[segment]}
      aria-label={segment}
      inputMode="numeric"
      className="h-9 w-11 rounded-md border border-input bg-transparent text-center text-sm shadow-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-primary"
    />
  );

  return (
    <div className="flex items-center gap-1.5">
      <ClockIcon className="size-4 shrink-0 opacity-50" />
      {segmentInput("hours")}
      <span className="text-sm text-muted-foreground">:</span>
      {segmentInput("minutes")}
      {showSeconds && (
        <>
          <span className="text-sm text-muted-foreground">:</span>
          {segmentInput("seconds")}
        </>
      )}
    </div>
  );
};

type DateTimePickerProps = {
  onSelect: (date: Date | undefined) => void;
  value?: Date;
  dateFormat?: string;
  placeholder?: string;
  onClear?: () => void;
  disabled?: boolean;
  /** Dates disabled on the calendar (react-day-picker Matcher). */
  disabledCalendar?: Matcher | Matcher[] | undefined;
  /** Show the seconds segment (default true). */
  showSeconds?: boolean;
  buttonProps?: ButtonProps;
};

export const DateTimePicker = ({
  onSelect,
  value,
  dateFormat = "PPP HH:mm:ss",
  placeholder = "Pick date & time",
  onClear,
  disabled,
  disabledCalendar,
  showSeconds = true,
  buttonProps,
}: DateTimePickerProps) => {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<Date | undefined>(value);

  // Two-way sync: also reacts when the parent clears the value.
  useEffect(() => {
    setDate(value);
  }, [value]);

  const handleDateSelect = (selectedDate: Date | undefined) => {
    if (!selectedDate) return;

    const updatedDate = new Date(selectedDate);

    // Preserve the existing time (incl. seconds) when only the date changes.
    if (date) {
      updatedDate.setHours(date.getHours(), date.getMinutes(), date.getSeconds());
    }

    setDate(updatedDate);
    onSelect(updatedDate);
  };

  const handleTimeChange = (updatedDate: Date) => {
    setDate(updatedDate);
    onSelect(updatedDate);
  };

  const handleNow = () => {
    const now = new Date();
    setDate(now);
    onSelect(now);
  };

  const handleClear = (event: MouseEvent<HTMLSpanElement>) => {
    event.stopPropagation();
    setDate(undefined);
    onClear?.();
    onSelect(undefined);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          data-empty={!date}
          disabled={disabled}
          {...(buttonProps || {})}
          className={cn(
            "h-9 w-full cursor-pointer justify-between gap-2 border-input bg-transparent px-3 text-left text-sm font-normal shadow-sm hover:bg-transparent hover:text-foreground focus-visible:ring-1 focus-visible:ring-primary disabled:bg-muted disabled:text-muted-foreground data-[empty=true]:text-muted-foreground",
            buttonProps?.className,
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            <CalendarIcon className="size-4 shrink-0 opacity-50" />
            <span className="truncate">{date ? format(date, dateFormat, { locale: id }) : placeholder}</span>
          </span>

          {onClear && date && (
            <span
              role="button"
              aria-label="Clear date & time"
              className="flex shrink-0 cursor-pointer items-center opacity-50 transition-opacity hover:opacity-100"
              onClick={handleClear}
            >
              <XCircleIcon className="size-4" />
            </span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent align="start" className="w-auto overflow-hidden p-0 pointer-events-auto">
        <div className="flex flex-col">
          <Calendar
            mode="single"
            disabled={disabledCalendar}
            selected={date}
            defaultMonth={date ?? new Date()}
            captionLayout="dropdown"
            className="w-full"
            onSelect={handleDateSelect}
          />

          <div className="flex items-center justify-between gap-3 border-t p-3">
            <TimeField date={date} showSeconds={showSeconds} onChange={handleTimeChange} />
            <Button variant="ghost" size="sm" className="h-9 shrink-0 text-xs" onClick={handleNow}>
              Now
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};
