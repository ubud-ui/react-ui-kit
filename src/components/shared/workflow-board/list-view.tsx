import { type ReactNode } from "react";
import { Checkbox, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/shadcn";
import { cn } from "@/libs/utils";
import { WorkflowPaginationBar, WorkflowStateSelect } from "./grid-view";
import { useWorkflowBoard } from "./context";

export type WorkflowListColumn<T> = {
  id: string;
  header: ReactNode;
  cell: (item: T) => ReactNode;
  headClassName?: string;
  cellClassName?: string;
};

type WorkflowListViewProps<T> = {
  /** Item yang dirender (biasanya sudah dipaging oleh aplikasi). */
  items?: T[];
  /** Kolom data — kolom checkbox & kolom state ditambahkan otomatis. */
  columns: WorkflowListColumn<T>[];
  /** Sembunyikan kolom state (Select pindah state per baris). */
  hideStateColumn?: boolean;
  /** Header kolom state; default "Status". */
  stateHeader?: ReactNode;
  className?: string;
};

/**
 * View list/table workflow board: padat informasi, multi-select via checkbox
 * (per baris + pilih semua), pindah state via Select per baris yang
 * tervalidasi rule workflow. Pagination dirender di bawah tabel.
 */
export const WorkflowListView = <T,>({
  items,
  columns,
  hideStateColumn = false,
  stateHeader = "Status",
  className,
}: WorkflowListViewProps<T>) => {
  const board = useWorkflowBoard<T>();
  const { getItemId, isSelected, isItemSelectable, toggleSelect, toggleSelectAll, onItemClick } = board;

  const data = items ?? board.items;
  const selectableIds = data.filter(isItemSelectable).map(getItemId);
  const allSelected = selectableIds.length > 0 && selectableIds.every(isSelected);

  return (
    <>
      <div className={cn("overflow-x-auto rounded-xl border bg-background", className)}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={() => toggleSelectAll(selectableIds)}
                  aria-label="Pilih semua"
                  disabled={selectableIds.length === 0}
                />
              </TableHead>
              {columns.map((column) => (
                <TableHead key={column.id} className={column.headClassName}>
                  {column.header}
                </TableHead>
              ))}
              {!hideStateColumn && <TableHead>{stateHeader}</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((item) => {
              const id = getItemId(item);

              return (
                <TableRow key={id} className={cn(onItemClick && "cursor-pointer")} onClick={() => onItemClick?.(item)}>
                  <TableCell onClick={(event) => event.stopPropagation()}>
                    <Checkbox
                      checked={isSelected(id)}
                      onCheckedChange={() => toggleSelect(id)}
                      aria-label="Pilih item"
                      disabled={!isItemSelectable(item)}
                    />
                  </TableCell>
                  {columns.map((column) => (
                    <TableCell key={column.id} className={column.cellClassName}>
                      {column.cell(item)}
                    </TableCell>
                  ))}
                  {!hideStateColumn && (
                    <TableCell onClick={(event) => event.stopPropagation()}>
                      <WorkflowStateSelect item={item} />
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
            {data.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length + (hideStateColumn ? 1 : 2)} className="py-10 text-center text-sm text-muted-foreground">
                  Tidak ada data.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <WorkflowPaginationBar />
    </>
  );
};
