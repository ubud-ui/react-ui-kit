# Date Picker

`DatePicker` (tanggal tunggal) dan `DateRangePicker` (rentang tanggal) dengan locale Indonesia. Mode popover kalender atau input native browser.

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

`value` bertipe `{ from?: Date; to?: Date }`:

```tsx
const [range, setRange] = useState<{ from?: Date; to?: Date }>();

<DateRangePicker value={range} onSelect={setRange} onReset={() => setRange(undefined)} />;
```

### Varian native + jam

`type="native"` memakai input tanggal bawaan browser; `withTimestamp` menambahkan jam:

```tsx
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
```

## Catatan

- Guard `!value.from || !value.to` penting pada varian native supaya state tidak tersimpan setengah (rentang belum lengkap).
- `wrapperClassNames` tersedia untuk mengatur lebar wrapper (mis. `"!max-w-none"`).
- DateRangePicker sering dipakai di dalam panel filter DropdownMenu — lihat [Dropdown & Popover](./dropdown-popover.md).
