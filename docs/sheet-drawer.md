# Sheet, FloatingSheet & Drawer

Panels that appear from a screen edge: `Sheet` (4 sides + rounded variants), `FloatingSheet` (floating, with close confirmation), and `Drawer` (mobile-style bottom panel, based on vaul).

## Import

```tsx
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  FloatingSheet,
  Sheet,
  SheetBody,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@ubud-ui/react-ui-kit";
```

## Sheet

`side`: `top` | `bottom` | `right` | `left` + rounded variants: `topRounded` | `bottomRounded` | `rightRounded` | `leftRounded`

```tsx
const [open, setOpen] = useState(false);

<Sheet open={open} onOpenChange={setOpen}>
  <SheetContent side="right" className="sm:!max-w-xl overflow-y-auto">
    {/* SheetHeader comes with a full-width bottom border.
       Plain content (without SheetBody) needs its own margin, e.g. mt-5 */}
    <SheetHeader>
      <SheetTitle>Sheet Title</SheetTitle>
    </SheetHeader>
    <div>Sheet content goes here.</div>
  </SheetContent>
</Sheet>;
```

## FloatingSheet

A floating sheet with `confirmClose`: closing via the overlay/Esc/X button shows a confirmation dialog first — ideal for long forms so input isn't lost accidentally. `children` is a **render prop**: `requestClose` = request closing through the confirmation path:

```tsx
const [open, setOpen] = useState(false);

<FloatingSheet open={open} onOpenChange={setOpen} confirmClose contentClassName="sm:max-w-xl">
  {(requestClose) => (
    <>
      <SheetHeader>
        <SheetTitle>Example Form</SheetTitle>
      </SheetHeader>
      <SheetBody>{/* long content → scrolls in the body (py-5 by default, scroll flush to the border) */}</SheetBody>
      {/* SheetFooter comes with a full-width top border (the counterpart of SheetHeader) */}
      <SheetFooter>
        <Button variant="outline" onClick={requestClose}>
          Cancel
        </Button>
        <Button onClick={() => setOpen(false)}>Save</Button>
      </SheetFooter>
    </>
  )}
</FloatingSheet>;
```

> After a successful submit, close directly with `setOpen(false)` (skipping the confirmation). The "Cancel" button uses `requestClose` so it still asks for confirmation.

> For **forms** inside a sheet (react-hook-form + zod, submit button placed in `SheetFooter`), follow the standard in [docs/form.md](./form.md).

## Drawer

A mobile-style bottom panel (vaul) that can be dragged to close:

```tsx
<Drawer>
  <DrawerTrigger asChild>
    <Button variant="secondary">Open Drawer</Button>
  </DrawerTrigger>
  <DrawerContent>
    <DrawerHeader>
      <DrawerTitle>Drawer Title</DrawerTitle>
    </DrawerHeader>
    <div className="px-4">Drawer content from the bottom of the screen.</div>
    <DrawerFooter>
      <DrawerClose asChild>
        <Button variant="outline">Close</Button>
      </DrawerClose>
    </DrawerFooter>
  </DrawerContent>
</Drawer>
```

## Which one to use when

- **Sheet**: standard side panel (details, short forms).
- **FloatingSheet**: long forms that need confirmation protection before closing.
- **Drawer**: quick actions in a mobile-first layout.
- Center-screen modals → see [Dialog](./dialog.md).
