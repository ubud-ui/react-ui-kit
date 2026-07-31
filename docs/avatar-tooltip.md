# Avatar & Tooltip

Profile pictures with initials fallback, and short explanatory tooltips.

## Import

```tsx
import { Avatar, AvatarFallback, AvatarImage, Tooltip, TooltipContent, TooltipTrigger } from "@ubud-ui/react-ui-kit";
```

## Avatar

`AvatarFallback` appears automatically when the image fails to load or is missing:

```tsx
<Avatar>
  <AvatarImage src={user.photoUrl} alt={user.name} />
  <AvatarFallback>{user.initials}</AvatarFallback>
</Avatar>

// Without an image — colored fallback
<Avatar>
  <AvatarFallback className="bg-primary-100 text-primary-700">MR</AvatarFallback>
</Avatar>
```

## Tooltip

`asChild` makes the trigger attach directly to the child element without an extra wrapper:

```tsx
<Tooltip>
  <TooltipTrigger asChild>
    <Button variant="outline">Hover me</Button>
  </TooltipTrigger>
  <TooltipContent>A short explanation of this action</TooltipContent>
</Tooltip>
```

### Variant

By default the tooltip is monochrome and follows the theme (black in light mode, white in dark mode). Use `variant` when a different look is needed:

| Variant   | Appearance                                                 |
| --------- | ---------------------------------------------------------- |
| `default` | Monochrome — `bg-foreground text-background` (theme-aware) |
| `primary` | Theme primary color                                        |
| `outline` | Popover background with border + shadow                    |

```tsx
<TooltipContent variant="primary">Primary action</TooltipContent>
<TooltipContent variant="outline">Neutral info</TooltipContent>
```

## Notes

- `TooltipContent` accepts `side` (`top`/`right`/`bottom`/`left`) and `sideOffset` to control positioning.
- Tooltips are for short explanations only — use a [Popover](./dropdown-popover.md) for interactive content.
