# Combobox

A select dropdown with search (searchable), a clear button, and support for server-side search.

## Import

```tsx
import { Combobox } from "@ubud-ui/react-ui-kit";
```

## Usage example

`options` is typed as `{ value: string; label: string }[]`:

```tsx
const [selected, setSelected] = useState<{ value: string; label: string } | null>(null);
const [options, setOptions] = useState(allOptions);

<Combobox
  initialValue={selected}
  options={options}
  onChange={(val) => setSelected(val)}
  onClear={() => setSelected(null)} // clearable → X button
  searchable
  clearable
  customableSearch // search controlled by you (server-side)
  onSearch={(keyword) => refetch(keyword)} // debounce/fetch on the app side
/>;
```

## Main props

| Prop                          | Description                                                           |
| ----------------------------- | --------------------------------------------------------------------- |
| `initialValue`                | Currently selected option (`{ value, label }` or `null`)              |
| `options`                     | The list of options being displayed                                   |
| `onChange`                    | Called when the user picks an option                                  |
| `onClear`                     | Called when the X button is pressed (active when `clearable`)         |
| `searchable`                  | Shows a search input inside the dropdown                              |
| `customableSearch`            | Search is controlled by the app (not the built-in client-side filter) |
| `customableSearchPlaceholder` | Placeholder for the search input                                      |
| `onSearch`                    | Keyword callback — run your own filter/fetch, then update `options`   |
| `prependIcon` / `appendIcon`  | Icon on the left/right of the trigger (ReactNode)                     |

## Keyboard support

| Key       | Behavior                                                                                   |
| --------- | ------------------------------------------------------------------------------------------ |
| `↑` / `↓` | Move highlight through the option list (incl. the "create" row)                            |
| `Enter`   | Select the highlighted option, or add the typed keyword when `customableSearch` is enabled |

The search input is auto-focused when the dropdown opens, so you can type and navigate immediately.

## Server-side search pattern

For API-backed search, enable `customableSearch` and fetch inside `onSearch` (debouncing is recommended), then update the `options` state from the result. Combobox never fetches on its own.
