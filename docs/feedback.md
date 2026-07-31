# Progress, Skeleton & Spinner

Loading feedback components: progress bar, skeleton placeholders, and spinner.

## Import

```tsx
import { Progress, Skeleton, SkeletonLoader, Spinner } from "@ubud-ui/react-ui-kit";
```

## Progress

A 0–100 progress bar:

```tsx
<Progress value={66} />
```

## Skeleton

A free-form placeholder — control its size with `className`:

```tsx
<Skeleton className="h-10 w-10 rounded-full" />
<Skeleton className="h-4 w-48" />
```

## SkeletonLoader

Ready-made skeleton presets — `variant`: `profile` | `text` | `table` | `form` | `card`; `count` = number of rows/cards:

```tsx
{
  isLoading ? <SkeletonLoader variant="table" count={3} /> : <MyTable rows={rows} />;
}
```

## Spinner

`fullPage` defaults to **true** (full-screen overlay); set it to `false` for inline usage. `size`: `sm` | `default` | `lg` | `xl`:

```tsx
// Full overlay while the page is loading
{
  isLoading && <Spinner label="Loading data..." />;
}

// Inline inside a button/row
<Spinner fullPage={false} size="sm" />;
```

## Which one to use when

- **Skeleton/SkeletonLoader**: initial load of content whose shape is already known (table, card, form).
- **Spinner**: short actions / page transitions where the content shape is not yet certain.
- **Progress**: processes with a measurable percentage (upload, multi-step wizard).
