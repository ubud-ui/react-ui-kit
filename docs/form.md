# Form Standard (React Hook Form + Zod)

The standard for building forms in every application that uses this ui-kit. The goal: every form shares the same structure, validation, and behavior — easy to read, easy to review, and visually consistent.

See a live example in the playground's **Form Standard** section (a complete form inside a `FloatingSheet`).

## Import

```tsx
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage, FormSection } from "@ubud-ui/react-ui-kit";
```

Dependencies on the application side (not bundled with the ui-kit):

```bash
npm install zod @hookform/resolvers
```

> `react-hook-form` is already a ui-kit dependency — no need to install it separately.

## Form Standard Rules

1. **The zod schema is the single source of validation.** Every rule (required, min/max, format) lives in the schema, not scattered across components. Error messages are written in the app's user-facing language.
2. **The DTO is derived from the schema** with `z.infer<typeof schema>` — never hand-write a form type/interface.
3. **`defaultValues` must be complete** for every field so the form is controlled from the very first render (avoiding the "uncontrolled to controlled" warning).
4. **Field anatomy is always the same:** `FormField → FormItem → FormLabel → FormControl → (FormDescription) → FormMessage`.
5. **Required fields are marked via `FormLabel required`** (an automatic red `*`) — never write the asterisk manually in the label text.
6. **Group fields by topic with `FormSection`** as soon as a form has more than ~4 fields.
7. **While a submit is in flight:** every button gets `disabled={isPending}` and the button label changes (e.g. `"Saving..."`); on success → `toast.success` + close the sheet + `form.reset()`.
8. **The submit button is always `type="submit"` inside `<form>`**; secondary buttons (Cancel/Back) are always `type="button"` so they never submit.

```tsx
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

const productFormSchema = z.object({
  name: z.string().min(3, "Product name must be at least 3 characters"),
  category: z.string().min(1, "Category is required"),
  description: z.string().optional(),
});

type ProductFormDto = z.infer<typeof productFormSchema>;

const form = useForm<ProductFormDto>({
  resolver: zodResolver(productFormSchema),
  defaultValues: { name: "", category: "", description: "" },
});
```

## Field Anatomy

```tsx
<FormField
  control={form.control}
  name="name"
  render={({ field }) => (
    <FormItem>
      <FormLabel required>Product Name</FormLabel>
      <FormControl>
        <Input placeholder="e.g. Gayo Coffee" {...field} />
      </FormControl>
      <FormDescription>Optional — helper text below the input.</FormDescription>
      <FormMessage /> {/* zod error message, shown automatically */}
    </FormItem>
  )}
/>
```

- `FormItem` provides the standard vertical spacing label → input → error (`grid gap-2`).
- `FormLabel` automatically turns red when the field has an error; the `required` prop adds the `*` marker.
- `FormControl` wires `id`, `aria-describedby`, and `aria-invalid` to the input.
- Non-native-input components (Select, Switch, Checkbox, DatePicker) are wired manually: `value={field.value}` + `onValueChange={field.onChange}` (or `checked`/`onCheckedChange`).

## FormSection — grouping fields

```tsx
import { FormSection } from "@ubud-ui/react-ui-kit";
import { CubeIcon } from "@heroicons/react/24/outline";

<FormSection icon={<CubeIcon className="size-5" />} title="Product Information" description="Product identity in the catalog">
  {/* ...FormField... */}
</FormSection>;
```

| Prop               | Type        | Default | Description                                                                               |
| ------------------ | ----------- | ------- | ----------------------------------------------------------------------------------------- |
| `title`            | `string`    | —       | Section title (required)                                                                  |
| `icon`             | `ReactNode` | —       | Icon inside a soft primary box; when present, fields are indented to align with the title |
| `description`      | `string`    | —       | Short description below the title                                                         |
| `className`        | `string`    | —       | Override the section wrapper                                                              |
| `contentClassName` | `string`    | —       | Override the field area (defaults to `space-y-5` + `sm:pl-12` when an icon is present)    |

Use `space-y-8` on the form container to space `FormSection`s apart.

## Forms inside a Sheet

The standard button placement: **`<form>` wraps `SheetBody` + `SheetFooter`**, so the submit button stays natively inside the form — Enter-to-submit works, no `form="form-id"` attribute is needed, the body still scrolls, and the header/footer stay put with their built-in borders.

```tsx
<FloatingSheet open={open} onOpenChange={handleOpenChange} confirmClose contentClassName="sm:max-w-xl">
  {(requestClose) => (
    <>
      <SheetHeader className="text-left">
        <SheetTitle>Add Product</SheetTitle>
        <SheetDescription>Fill in the form below</SheetDescription>
      </SheetHeader>

      <Form {...form}>
        {/* flex min-h-0 flex-1 flex-col takes over the flex role of SheetContent —
            no gap, so scrolling content is cut exactly at the header/footer border */}
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
          <SheetBody className="space-y-8">{/* ...FormSection... */}</SheetBody>

          <SheetFooter>
            <Button type="button" variant="outline" onClick={requestClose} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : "Save"}
            </Button>
          </SheetFooter>
        </form>
      </Form>
    </>
  )}
</FloatingSheet>
```

Notes:

- `SheetFooter` already has a built-in full-width top border (the counterpart of `SheetHeader`'s bottom border) — no manual sticky/border styling needed.
- If the submit button **has to** live outside the `<form>` element (e.g. the footer is rendered by another component), use the HTML `form` attribute: set `<form id="product-form">` then `<Button type="submit" form="product-form">`. This is a fallback, not the primary standard.
- Reset the form when the sheet closes: call `form.reset(DEFAULT_VALUES)` in `onOpenChange(false)`.
- For forms that mutate data, combine them with `confirmClose` on `FloatingSheet` so users don't lose their input by closing accidentally — see [docs/sheet-drawer.md](./sheet-drawer.md).

## Multi-step forms

For a multi-step wizard in a single sheet: one schema + one form component per step, the per-step DTO state kept in the parent, and a `type="button"` "Back" button. Re-validate every step (`schema.safeParse`) before the final submit, then jump to the first step that fails.

## Which one to use when

- **Simple forms with ≤ 3 fields** (e.g. rename, change status) → `FormField` alone without `FormSection`, can live in a `Dialog`.
- **Full entity forms** (create/edit with many fields) → `FloatingSheet` + one `FormSection` per topic + `confirmClose`.
- **File upload fields** → use [StorageFileUploader](./storage.md) / [ChunkStorageFileUploader](./chunk-storage.md), and store `uploadedFiles[].id` into the form field via `form.setValue`.
