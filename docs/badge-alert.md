# Badge & Alert

Small status labels (Badge) and contextual message panels (Alert).

## Import

```tsx
import { Alert, AlertDescription, AlertTitle, Badge } from "@ubud-ui/react-ui-kit";
```

## Badge

| Prop      | Values                                                                                                                | Default   |
| --------- | --------------------------------------------------------------------------------------------------------------------- | --------- |
| `variant` | `default` `secondary` `tertiary` `destructive` `outline` `info` `success` `warning` `danger` `orange` `purple` `gray` | `default` |
| `shape`   | `pill` (capsule) \| `default` (regular rounded corners)                                                               | `pill`    |

```tsx
<Badge variant="success">3 vacancies</Badge>
<Badge variant="warning" shape="default">Pending</Badge>
<Badge variant="gray">Inactive</Badge>
```

## Alert

| Prop          | Values                                        | Description                                        |
| ------------- | --------------------------------------------- | -------------------------------------------------- |
| `variant`     | `default` `info` `success` `warning` `danger` | Colors & icon adapt accordingly                    |
| `title`       | `string`                                      | Shortcut — no need for a manual `AlertTitle`       |
| `description` | `string`                                      | Shortcut — no need for a manual `AlertDescription` |
| `onClose`     | `() => void`                                  | Optional; when provided a close button appears     |

### Shorthand (shortcut props)

```tsx
<Alert variant="success" title="Success" description="Data saved successfully." />
<Alert variant="danger" title="Failed" description="Something went wrong." onClose={handleClose} />
```

### Composition (full control over the content)

```tsx
<Alert>
  <AlertTitle>Information</AlertTitle>
  <AlertDescription>Any content here — buttons, links, and so on are allowed.</AlertDescription>
</Alert>
```
