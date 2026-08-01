import { DatePicker, DateRangePicker, DateTimePicker } from "@/components";
import { useState } from "react";
import { Section } from "../../shared/section";
import { CodeSnippet, UsageDocs } from "../../shared/usage-docs";

export const DatesSection = () => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedDateTime, setSelectedDateTime] = useState<Date | undefined>();
  const [selectedRange, setSelectedRange] = useState<any>();

  return (
    <Section
      id="dates"
      title="Date Picker"
      description="DatePicker, DateTimePicker & DateRangePicker (popover + native, locale Indonesia). Time input DateTimePicker: ketik 2 digit auto-lanjut, ↑ ↓ untuk step, paste '14:30:00' langsung terisi."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <DatePicker value={selectedDate} onSelect={(value) => setSelectedDate(value)} onClear={() => setSelectedDate(undefined)} />
        <DateTimePicker
          value={selectedDateTime}
          onSelect={(value) => setSelectedDateTime(value)}
          onClear={() => setSelectedDateTime(undefined)}
        />
        <DateRangePicker value={selectedRange} onSelect={(value) => setSelectedRange(value)} onReset={() => setSelectedRange(undefined)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <DateRangePicker
          type="native"
          withTimestamp
          wrapperClassNames="!max-w-none"
          value={{ from: selectedRange?.from, to: selectedRange?.to }}
          display="default"
          onSelect={(value) => {
            if (!value.from || !value.to) return;
            setSelectedRange(value);
          }}
          onReset={() => setSelectedRange(undefined)}
        />
      </div>
      <UsageDocs>
        <CodeSnippet
          title="DatePicker"
          code={`
import { DatePicker } from "@ubud-ui/react-ui-kit";

const [date, setDate] = useState<Date | undefined>();

<DatePicker value={date} onSelect={setDate} onClear={() => setDate(undefined)} />
`}
        />
        <CodeSnippet
          title="DateTimePicker"
          code={`
import { DateTimePicker } from "@ubud-ui/react-ui-kit";

const [dateTime, setDateTime] = useState<Date | undefined>();

<DateTimePicker
  value={dateTime}
  onSelect={setDateTime}
  onClear={() => setDateTime(undefined)}
  dateFormat="PPP HH:mm:ss"   // date-fns format (default shown)
  showSeconds                 // set false to hide the SS segment
/>

// Time input UX: type two digits to auto-advance (HH → MM → SS),
// ArrowUp/ArrowDown to step values, ArrowLeft/Right to move between
// segments, Backspace on empty segment goes back, "Now" sets current
// date-time, and pasting "14:30:00" fills all segments at once.
`}
        />
        <CodeSnippet
          title="DateRangePicker"
          code={`
import { DateRangePicker } from "@ubud-ui/react-ui-kit";

// value: { from?: Date; to?: Date }
const [range, setRange] = useState<{ from?: Date; to?: Date }>();

<DateRangePicker value={range} onSelect={setRange} onReset={() => setRange(undefined)} />

// Varian native (input tanggal bawaan browser) + jam:
<DateRangePicker
  type="native"
  withTimestamp
  value={range}
  onSelect={(value) => {
    if (!value.from || !value.to) return; // tunggu keduanya terisi
    setRange(value);
  }}
  onReset={() => setRange(undefined)}
/>
`}
        />
      </UsageDocs>
    </Section>
  );
};
