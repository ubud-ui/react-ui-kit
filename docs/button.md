# Button

Button with a CVA variant system — used for every click action in the application.

## Import

```tsx
import { Button } from "@ubud-ui/react-ui-kit";
```

## Main props

| Prop       | Values                                                                                               | Default   | Description                                                                |
| ---------- | ---------------------------------------------------------------------------------------------------- | --------- | -------------------------------------------------------------------------- |
| `variant`  | `default` `secondary` `tertiary` `success` `warning` `danger` `destructive` `outline` `ghost` `link` | `default` | Visual style of the button                                                 |
| `size`     | `sm` `default` `lg` `icon` `none`                                                                    | `default` | `icon` = square button for icons; `none` = no padding/height (inline link) |
| `asChild`  | `boolean`                                                                                            | `false`   | Render as the child element (e.g. `<Link>`) without a wrapper              |
| `disabled` | `boolean`                                                                                            | `false`   | —                                                                          |

## Usage example

```tsx
<Button variant="default" size="default" onClick={handleSave}>
  Save
</Button>

<Button variant="outline" size="sm" disabled={isPending}>
  Cancel
</Button>

// Icon button
<Button variant="outline" size="icon" aria-label="Search">
  <MagnifyingGlassIcon className="size-5" />
</Button>
```

### Inline link inside a sentence

`size="none"` removes padding/height so the button blends into the text flow:

```tsx
<p>
  By continuing, you accept our{" "}
  <Button variant="link" size="none" onClick={openTerms}>
    terms & conditions
  </Button>
  .
</p>
```

## Notes

- `danger` vs `destructive`: both are red — `destructive` follows the shadcn token, `danger` follows the brand color scale.
- Live demo of every variant & size: open the playground → **Button** section.
