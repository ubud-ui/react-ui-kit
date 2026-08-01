# Date Picker

`DatePicker` (single date), `DateTimePicker` (date + time), and `DateRangePicker` (date range) with Indonesian locale. Either a calendar popover or a native browser input.

## Import

```tsx
import { DatePicker, DateTimePicker, DateRangePicker } from "@ubud-ui/react-ui-kit";
```

## DatePicker

```tsx
const [date, setDate] = useState<Date | undefined>();

<DatePicker value={date} onSelect={setDate} onClear={() => setDate(undefined)} />;
```

## DateTimePicker

Calendar + segmented time input (HH : MM : SS) in one popover. Selecting a date preserves the already-entered time, and vice versa.

```tsx
const [dateTime, setDateTime] = useState<Date | undefined>();

<DateTimePicker
  value={dateTime}
  onSelect={setDateTime}
  onClear={() => setDateTime(undefined)}
  dateFormat="PPP HH:mm:ss" // date-fns format (default shown)
  showSeconds // set false to hide the SS segment
/>;
```

### Time input UX

The time field is a segmented input instead of the native `<input type="time">`:

| Action                          | Behavior                                    |
| ------------------------------- | ------------------------------------------- |
| Type two digits                 | Commits the value and jumps to next segment |
| `↑` / `↓`                       | Step the focused segment up/down (wraps)    |
| `←` / `→`                       | Move between segments                       |
| `Backspace` on an empty segment | Moves back to the previous segment          |
| Paste `"14:30:00"`              | Fills all segments at once                  |
| **Now** button                  | Sets the current date-time                  |

### Main props

| Prop          | Description                                                           |
| ------------- | --------------------------------------------------------------------- |
| `value`       | Currently selected date-time                                          |
| `onSelect`    | Called with the updated `Date` (or `undefined` on clear)              |
| `onClear`     | Called when the clear (X) button is pressed                           |
| `dateFormat`  | date-fns format string for the trigger label (default `PPP HH:mm:ss`) |
| `placeholder` | Trigger label when empty                                              |
| `disabled`    | Disabled dates on the calendar (react-day-picker `Matcher`)           |
| `showSeconds` | Shows the seconds segment (default `true`)                            |
| `buttonProps` | Extra props for the trigger button                                    |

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
