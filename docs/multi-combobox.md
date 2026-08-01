# Multi Combobox

A multi-select dropdown with chips, built-in search, keyboard navigation, and two creation modes: create a new option from the typed keyword (`customableSearch`) or pure free-typing such as email contacts (`freeInput`).

## Import

```tsx
import { MultiCombobox, type ComboboxOption } from "@ubud-ui/react-ui-kit";
```

## Output contract

The component always emits the same shape regardless of mode — an array of `ComboboxOption`:

```ts
type ComboboxOption = { value: any; label: string };

onChange: (value: ComboboxOption[]) => void;
```

## Usage examples

### 1. Select from options

```tsx
const [selected, setSelected] = useState<ComboboxOption[]>([]);

<MultiCombobox
  options={options}
  initialValue={selected}
  onChange={(values) => setSelected(values)}
  placeholder="Select skills..."
  searchable // search input inside the dropdown (default: true)
  maxSelections={4} // optional selection limit
/>;
```

### 2. Select from options OR create from the typed keyword

```tsx
<MultiCombobox
  options={options}
  initialValue={tags}
  onChange={(values) => setTags(values)}
  customableSearch // shows an 'Add "keyword"' row
  customableSearchPlaceholder="Add tag"
  onSearch={(keyword) => refetch(keyword)} // optional server-side search
/>
```

### 3. Free input mode (e.g. email contacts)

No option list — the field becomes a tag input. Type a value, then press **Enter** or **Tab** (or comma) to add it as a chip.

```tsx
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

<MultiCombobox
  options={[]}
  freeInput
  validate={(value) => EMAIL_REGEX.test(value)}
  initialValue={emails}
  onChange={(values) => setEmails(values)}
  placeholder="Type an email then press Enter..."
/>;
```

## Keyboard support

| Key                | Behavior                                                              |
| ------------------ | --------------------------------------------------------------------- |
| `↑` / `↓`          | Move highlight through the option list (incl. the "create" row)       |
| `Enter`            | Select the highlighted option, or add the typed keyword when creating |
| `Tab` / `,`        | In `freeInput` mode: add the typed value as a chip                    |
| `Backspace`        | When the input is empty, remove the last chip                         |
| Paste (free input) | `"a@mail.com, b@mail.com"` is split and added as multiple chips       |

## Main props

| Prop                          | Description                                                           |
| ----------------------------- | --------------------------------------------------------------------- |
| `options`                     | The list of options (`{ value, label }[]`)                            |
| `initialValue`                | Currently selected values (`ComboboxOption[]` or `null`)              |
| `onChange`                    | Called with the full array of selected values on every change         |
| `onClear`                     | Called when the clear (X) button is pressed (active when `clearable`) |
| `searchable`                  | Shows a search input inside the dropdown (default `true`)             |
| `onSearch`                    | Keyword callback — run your own filter/fetch, then update `options`   |
| `customableSearch`            | Allows creating a new option from the typed keyword                   |
| `customableSearchPlaceholder` | Label prefix for the "create" row (default `"Add "`)                  |
| `freeInput`                   | Pure tag-input mode — no dropdown, type + Enter/Tab to add            |
| `validate`                    | Optional validator for `freeInput` (returning `false` blocks the add) |
| `excludedOptions`             | Option values hidden from the list                                    |
| `maxSelections`               | Maximum number of selected chips                                      |
| `disabled`                    | Disables the field                                                    |

## Notes

- Selecting an option keeps the dropdown open so several values can be picked in one go; picking an already-selected option deselects it.
- Duplicates are prevented by case-insensitive label comparison.
- In `freeInput` mode an invalid value (per `validate`) flashes a destructive border and is not added.
- The component never fetches on its own — for API-backed search, update `options` from `onSearch` (debouncing recommended).
