# DropdownMenu, Popover & HoverCard

Floating content anchored to a trigger: menus/panels on click (DropdownMenu, Popover) and previews on hover (HoverCard).

## Import

```tsx
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@ubud-ui/react-ui-kit";
```

## DropdownMenu

The content is free-form — a common example is a filter panel containing an Accordion + DateRangePicker. `open`/`onOpenChange` are optional; go controlled when you need to close it manually (e.g. after clicking "Apply"):

```tsx
const [open, setOpen] = useState(false);

<DropdownMenu open={open} onOpenChange={setOpen}>
  <DropdownMenuTrigger asChild>
    <Button variant="outline">Filter</Button>
  </DropdownMenuTrigger>
  {/* p-0 when the content is not a regular menu item (form/accordion/etc.) */}
  <DropdownMenuContent className="w-[300px] p-0" align="start">
    {/* free-form content: Accordion, DateRangePicker, filter checkboxes, etc. */}
  </DropdownMenuContent>
</DropdownMenu>;
```

## Popover

Opened on click — for small forms, filters, or interactive short info:

```tsx
<Popover>
  <PopoverTrigger asChild>
    <Button variant="outline">Popover</Button>
  </PopoverTrigger>
  <PopoverContent>Free-form popover content — a form, filter, or brief info.</PopoverContent>
</Popover>
```

## HoverCard

Appears on hover — for info previews (profiles, entity summaries):

```tsx
<HoverCard>
  <HoverCardTrigger asChild>
    <Button variant="link">@ubud-ui</Button>
  </HoverCardTrigger>
  <HoverCardContent>Extra info shown on hover.</HoverCardContent>
</HoverCard>
```

## Which one to use when

- **DropdownMenu**: action/menu lists, or a filter panel anchored to a button.
- **Popover**: small interactive content that is not a menu.
- **HoverCard**: read-only preview on hover (not reliable on touch screens).
- A single non-interactive sentence of explanation → [Tooltip](./avatar-tooltip.md).
