# Date Picker

`DatePicker` (single date) and `DateRangePicker` (date range) with Indonesian locale. Either a calendar popover or a native browser input.

## Import

```tsx
import { DatePicker, DateRangePicker } from "@ubud-ui/react-ui-kit";
```

## DatePicker

```tsx
const [date, setDate] = useState<Date | undefined>();

<DatePicker value={date} onSelect={setDate} onClear={() => setDate(undefined)} />;
```

## DateRangePicker

`value` is typed as `{ from?: Date; to?: Date }`:

```tsx
const [range, setRange] = useState<{ from?: Date; to?: Date }>();

<DateRangePicker value={range} onSelect={setRange} onReset={() => setRange(undefined)} />;
```

### Native variant + time

`type="native"` uses the browser's built-in date input; `withTimestamp` adds a time component:

```tsx
<DateRangePicker
  type="native"
  withTimestamp
  value={range}
  onSelect={(value) => {
    if (!value.from || !value.to) return; // wait until both are filled
    setRange(value);
  }}
  onReset={() => setRange(undefined)}
/>
```

## Notes

- The `!value.from || !value.to` guard matters on the native variant so state is never stored half-filled (incomplete range).
- `wrapperClassNames` is available to control the wrapper width (e.g. `"!max-w-none"`).
- DateRangePicker is often used inside a DropdownMenu filter panel — see [Dropdown & Popover](./dropdown-popover.md).
