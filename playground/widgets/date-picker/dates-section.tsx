import { DatePicker, DateRangePicker } from "@/components";
import { useState } from "react";
import { Section } from "../../shared/section";
import { CodeSnippet, UsageDocs } from "../../shared/usage-docs";

export const DatesSection = () => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedRange, setSelectedRange] = useState<any>();

  return (
    <Section id="dates" title="Date Picker" description="DatePicker & DateRangePicker (popover + native, locale Indonesia).">
      <div className="grid gap-4 sm:grid-cols-2">
        <DatePicker value={selectedDate} onSelect={(value) => setSelectedDate(value)} onClear={() => setSelectedDate(undefined)} />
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
