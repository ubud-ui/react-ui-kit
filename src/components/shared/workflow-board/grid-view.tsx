import { type ReactNode } from "react";
import { Badge, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/shadcn";
import { cn } from "@/libs/utils";
import { Pagination } from "../pagination";
import { useWorkflowBoard } from "./context";

/** Footer pagination bersama grid/list — hanya raise event onPageChange. */
export const WorkflowPaginationBar = () => {
  const { pagination } = useWorkflowBoard();
  if (!pagination || pagination.pageCount <= 1) return null;

  return (
    <div className="mt-4 flex justify-center">
      <Pagination currentPage={pagination.page} pageCount={pagination.pageCount} onPageChange={pagination.onPageChange} />
    </div>
  );
};

/**
 * Select pindah state per item (dipakai list view / kartu grid): opsi
 * di-disable sesuai rule workflow; item locked tampil badge saja.
 */
export const WorkflowStateSelect = <T,>({ item, className }: { item: T; className?: string }) => {
  const { states, stateMap, getItemState, canTransition, isItemMovable, moveItem, isMutating } = useWorkflowBoard<T>();
  const currentId = getItemState(item);
  const current = stateMap.get(currentId);

  // State final/terkunci: badge saja — tidak ada Select.
  if (!isItemMovable(item)) {
    return (
      <Badge variant="outline" className={cn("text-xs font-medium", current?.badgeClassName)}>
        {current?.label ?? currentId}
      </Badge>
    );
  }

  return (
    <Select value={currentId} onValueChange={(value) => moveItem(item, value)} disabled={isMutating}>
      <SelectTrigger className={cn("h-8 w-[160px] text-xs", className)} onClick={(event) => event.stopPropagation()}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {states.map((state) => (
          <SelectItem
            key={state.id}
            value={state.id}
            className="text-xs"
            disabled={state.id !== currentId && !canTransition(currentId, state.id)}
          >
            {state.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

/** Badge state item mengikuti definisi workflow (label + badgeClassName). */
export const WorkflowStateBadge = <T,>({ item, className }: { item: T; className?: string }) => {
  const { stateMap, getItemState } = useWorkflowBoard<T>();
  const state = stateMap.get(getItemState(item));

  return (
    <Badge variant="outline" className={cn("text-xs font-medium", state?.badgeClassName, className)}>
      {state?.label ?? getItemState(item)}
    </Badge>
  );
};

type WorkflowGridViewProps<T> = {
  /** Item yang dirender (biasanya sudah dipaging oleh aplikasi). */
  items?: T[];
  renderItem: (item: T, meta: { selected: boolean }) => ReactNode;
  className?: string;
};

/**
 * View grid workflow board: kartu ukuran penuh dengan badge state — pindah
 * state via WorkflowStateSelect di dalam kartu atau bulk bar. Pagination
 * (bila di-set di provider) dirender di bawah grid.
 */
export const WorkflowGridView = <T,>({ items, renderItem, className }: WorkflowGridViewProps<T>) => {
  const board = useWorkflowBoard<T>();
  const data = items ?? board.items;

  return (
    <>
      <div className={cn("grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4", className)}>
        {data.map((item) => renderItem(item, { selected: board.isSelected(board.getItemId(item)) }))}
      </div>
      <WorkflowPaginationBar />
    </>
  );
};
