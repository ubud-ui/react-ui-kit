# Table & Pagination

shadcn-style composable tables and link-based pagination.

## Import

```tsx
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@ubud-ui/react-ui-kit";
```

## Table

Wrap it in a bordered container so the corners round off neatly:

```tsx
<div className="overflow-hidden rounded-xl border">
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Name</TableHead>
        <TableHead>Status</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {rows.map((row) => (
        <TableRow key={row.id}>
          <TableCell>{row.name}</TableCell>
          <TableCell>{row.status}</TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
</div>
```

## Pagination

`href` for link-based navigation (query params); or swap it for `onClick` for state-based pagination:

```tsx
<Pagination>
  <PaginationContent>
    <PaginationItem>
      <PaginationPrevious href="?page=1" />
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href="?page=1" isActive>
        1
      </PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href="?page=2">2</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationEllipsis />
    </PaginationItem>
    <PaginationItem>
      <PaginationNext href="?page=2" />
    </PaginationItem>
  </PaginationContent>
</Pagination>
```

## Notes

- `isActive` marks the current page on `PaginationLink`.
- For data tables with a per-row status, combine them with a [Badge](./badge-alert.md) inside `TableCell`.
- For state/stage-based boards with multi-select, see [Workflow Board](./workflow-board.md), which ships with a built-in list view + pagination.
