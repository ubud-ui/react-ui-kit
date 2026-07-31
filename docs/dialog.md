# Dialog & AlertDialog

Standard modal dialog, dialog with a scrollable body, a ready-made confirmation dialog, and AlertDialog.

## Import

```tsx
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  ConfirmationDialog,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@ubud-ui/react-ui-kit";
```

## Dialog

`DialogBody` is optional — long content scrolls inside the body while the header & footer stay visible:

```tsx
<Dialog>
  <DialogTrigger asChild>
    <Button variant="outline">Open Dialog</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Title</DialogTitle>
      <DialogDescription>A short description.</DialogDescription>
    </DialogHeader>
    <DialogBody>Long content goes here…</DialogBody>
    <DialogFooter>
      <Button>Save</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

For external control, use `open` + `onOpenChange` on `Dialog` (without `DialogTrigger`).

## ConfirmationDialog

A ready-made confirmation dialog — controlled, ideal for destructive actions. `buttonVariant` sets the variant of the confirm button:

```tsx
const [open, setOpen] = useState(false);

<ConfirmationDialog
  open={open}
  onOpenChange={setOpen}
  buttonVariant="destructive"
  onConfirmed={() => {
    setOpen(false);
    deleteItem();
  }}
>
  <DialogTrigger asChild>
    <Button variant="outline">Delete</Button>
  </DialogTrigger>
</ConfirmationDialog>;
```

## AlertDialog

Manual shadcn-style composition when you need full control over the confirmation content:

```tsx
<AlertDialog>
  <AlertDialogTrigger asChild>
    <Button variant="destructive">Delete Data</Button>
  </AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Are you sure you want to delete this?</AlertDialogTitle>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction onClick={deleteItem}>Yes, delete</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

## Which one to use when

- **Dialog**: forms/interactive content inside a modal.
- **ConfirmationDialog**: quick confirmation with standard copy.
- **AlertDialog**: confirmation with custom content; cannot be dismissed by clicking the overlay (per Radix semantics).
- Panels sliding in from a screen edge → see [Sheet & Drawer](./sheet-drawer.md).
