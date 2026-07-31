# Table & Pagination

Tabel komposisi ala shadcn dan pagination berbasis link.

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

Bungkus dengan container ber-border agar sudut membulat rapi:

```tsx
<div className="overflow-hidden rounded-xl border">
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Nama</TableHead>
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

`href` untuk navigasi berbasis link (query params); atau ganti dengan `onClick` untuk pagination berbasis state:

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

## Catatan

- `isActive` menandai halaman aktif pada `PaginationLink`.
- Untuk tabel data dengan status per baris, kombinasikan dengan [Badge](./badge-alert.md) di dalam `TableCell`.
- Untuk board berbasis state/tahap dengan multi-select, lihat [Workflow Board](./workflow-board.md) yang punya list view + pagination bawaan.
