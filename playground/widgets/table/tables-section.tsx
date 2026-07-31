import {
  Badge,
  Button,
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
} from "@/components";
import { Section } from "../../shared/section";
import { CodeSnippet, UsageDocs } from "../../shared/usage-docs";

export const TablesSection = () => (
  <Section id="tables" title="Table & Pagination">
    <div className="overflow-hidden relative rounded-xl border border-gray-200">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="!pl-4">Nama</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right pr-4">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[
            { name: "Budi Santoso", status: "Aktif" },
            { name: "Siti Aminah", status: "Draft" },
          ].map((row) => (
            <TableRow key={row.name}>
              <TableCell className="!pl-4">{row.name}</TableCell>
              <TableCell>
                <Badge variant={row.status === "Aktif" ? "default" : "outline"}>{row.status}</Badge>
              </TableCell>
              <TableCell className="text-right pr-4">
                <Button variant="ghost" size="sm">
                  Detail
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#tables" />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#tables" isActive>
            1
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#tables">2</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="#tables" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
    <UsageDocs>
      <CodeSnippet
        title="Table"
        code={`
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@ubud-ui/react-ui-kit";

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
`}
      />
      <CodeSnippet
        title="Pagination"
        code={`
import {
  Pagination, PaginationContent, PaginationEllipsis, PaginationItem,
  PaginationLink, PaginationNext, PaginationPrevious,
} from "@ubud-ui/react-ui-kit";

// href untuk navigasi berbasis link; atau ganti dengan onClick untuk state
<Pagination>
  <PaginationContent>
    <PaginationItem><PaginationPrevious href="?page=1" /></PaginationItem>
    <PaginationItem><PaginationLink href="?page=1" isActive>1</PaginationLink></PaginationItem>
    <PaginationItem><PaginationLink href="?page=2">2</PaginationLink></PaginationItem>
    <PaginationItem><PaginationEllipsis /></PaginationItem>
    <PaginationItem><PaginationNext href="?page=2" /></PaginationItem>
  </PaginationContent>
</Pagination>
`}
      />
    </UsageDocs>
  </Section>
);
