# BigRadio

A card-style radio group — each option renders as a selectable card with a radio indicator, a bold label, and an optional description line. Useful when options need more visual weight than a standard RadioGroup (e.g. plan selection, work schedule, pricing tiers).

## Import

```tsx
import { BigRadio, type BigRadioOption } from "@ubud-ui/react-ui-kit";
```

## Usage example

```tsx
const [workdays, setWorkdays] = useState("5");

<BigRadio
  value={workdays}
  onChange={setWorkdays}
  columns={2}
  options={[
    { value: "5", label: "5 working days", description: "2 days off per week" },
    { value: "6", label: "6 working days", description: "1 day off per week" },
    { value: "7", label: "7 working days", description: "No days off", disabled: true },
  ]}
/>;
```

## Props

| Prop        | Description                                              |
| ----------- | -------------------------------------------------------- |
| `options`   | Array of `{ value, label, description?, disabled? }`     |
| `value`     | Currently selected value (`string \| null`)              |
| `onChange`  | Called with the selected option's `value`                |
| `columns`   | Responsive grid columns: `1`, `2` (default), `3`, or `4` |
| `disabled`  | Disables all options                                     |
| `className` | Additional classes for the grid wrapper                  |

## Behavior

- Fully controlled — parent owns the state via `value` + `onChange`.
- Per-option `disabled` grays out individual cards.
- Keyboard accessible: each card is a `<button>` with `role="radio"` and `aria-checked`, focusable with visible ring.
- Selected state uses `border-primary` + `ring-1` + subtle `bg-primary/5` tint; adapts to dark mode via theme tokens.
