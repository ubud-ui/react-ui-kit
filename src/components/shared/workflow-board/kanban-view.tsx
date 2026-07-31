import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { ArrowRightIcon, ChevronDoubleLeftIcon, ChevronDoubleRightIcon } from "@heroicons/react/24/outline";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { cn } from "@/libs/utils";
import { useWorkflowBoard, type WorkflowKanbanLoadMore, type WorkflowState, type WorkflowStateId } from "./context";

type WorkflowKanbanViewProps<T> = {
  /** Render kartu item — selected/dragging disediakan untuk styling. */
  renderItem: (item: T, meta: { selected: boolean; dragging: boolean }) => ReactNode;
  /** Jumlah kartu awal per kolom (mode client); bertambah via "muat lagi". */
  columnChunk?: number;
  /**
   * Mode server: pagination per kolom di-handle aplikasi — override
   * `kanbanLoadMore` dari provider bila perlu. Bila aktif, semua item source
   * kanban dirender (tanpa limit client) dan tombol "muat lagi" me-raise
   * event ke aplikasi.
   */
  loadMore?: WorkflowKanbanLoadMore;
  /** Persist state collapse kolom per browser (localStorage). */
  collapseStorageKey?: string;
  /** Tinggi minimum area drop kolom. */
  columnMinHeight?: string;
  className?: string;
};

const DraggableCard = ({ id, disabled, children }: { id: string; disabled: boolean; children: ReactNode }) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id, disabled });

  return (
    <div ref={setNodeRef} {...listeners} {...attributes} className={cn(!disabled && "cursor-grab", isDragging && "opacity-40")}>
      {children}
    </div>
  );
};

const KanbanColumn = ({
  state,
  count,
  isEmpty,
  collapsed,
  droppable,
  onToggleCollapse,
  loadMore,
  minHeight,
  children,
}: {
  state: WorkflowState;
  /** Angka badge kolom — total server bila tersedia, selain itu jumlah loaded. */
  count: number;
  isEmpty: boolean;
  collapsed: boolean;
  /** Kolom target valid untuk item yang sedang di-drag. */
  droppable: boolean;
  onToggleCollapse?: () => void;
  /** Aksi "muat lagi" — sudah dihitung parent (client chunk / event server). */
  loadMore?: { label: string; disabled?: boolean; onClick: () => void };
  minHeight: string;
  children: ReactNode;
}) => {
  const { setNodeRef, isOver } = useDroppable({ id: state.id, disabled: !droppable });

  const accent = <span className={cn("size-2 shrink-0 rounded-full", state.accentClassName ?? "bg-gray-400")} />;
  const countBadge = (
    <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground">{count}</span>
  );

  // Kolom terlipat: strip vertikal ramping — tetap jadi drop target supaya
  // kartu bisa langsung dijatuhkan tanpa membuka kolom dulu.
  if (collapsed) {
    return (
      <div
        ref={setNodeRef}
        className={cn(
          "flex w-11 shrink-0 flex-col rounded-xl border bg-muted/50 transition-colors",
          isOver && droppable && "bg-primary-50 ring-2 ring-inset ring-primary-200",
        )}
      >
        <button
          type="button"
          onClick={onToggleCollapse}
          title="Perlebar kolom"
          className="flex flex-1 flex-col items-center gap-2.5 rounded-xl py-3 text-muted-foreground transition-colors hover:bg-muted"
        >
          <ChevronDoubleLeftIcon className="size-3.5 text-muted-foreground/60" />
          {accent}
          <span className="text-xs font-semibold [writing-mode:vertical-rl]">{state.label}</span>
          {countBadge}
        </button>
      </div>
    );
  }

  return (
    <div className="flex min-w-[270px] flex-1 flex-col rounded-xl border bg-muted/50">
      <div className="flex items-center gap-2 rounded-t-xl border-b bg-background px-3 py-2.5">
        {accent}
        <p className="text-sm font-semibold">{state.label}</p>
        <span className="ml-auto" />
        {countBadge}
        {state.collapsible && onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Lipat kolom"
            className="rounded-md p-1 text-muted-foreground/60 transition-colors hover:bg-muted hover:text-muted-foreground"
          >
            <ChevronDoubleRightIcon className="size-3.5" />
          </button>
        )}
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          "flex flex-1 flex-col gap-2 rounded-b-xl p-2 transition-colors",
          isOver && droppable && "bg-primary-50 ring-2 ring-inset ring-primary-200",
        )}
        style={{ minHeight }}
      >
        {children}
        {isEmpty && <p className="mt-6 text-center text-xs text-muted-foreground">Tidak ada data.</p>}
        {loadMore && (
          <button
            type="button"
            onClick={loadMore.onClick}
            disabled={loadMore.disabled}
            className="mt-1 rounded-lg border border-dashed bg-background py-2 text-xs font-medium text-primary transition-colors hover:bg-primary-50 disabled:cursor-wait disabled:opacity-60"
          >
            {loadMore.label}
          </button>
        )}
      </div>
    </div>
  );
};

/**
 * View kanban workflow board: satu kolom per state, pindah state via drag &
 * drop yang tervalidasi rule workflow (kolom yang bukan target valid tidak
 * menerima drop). Mendukung multi-drag (kartu terpilih ikut pindah bersama),
 * kolom collapsible, dan load-more per kolom.
 */
export const WorkflowKanbanView = <T,>({
  renderItem,
  columnChunk = 10,
  loadMore,
  collapseStorageKey,
  columnMinHeight = "160px",
  className,
}: WorkflowKanbanViewProps<T>) => {
  const board = useWorkflowBoard<T>();
  const {
    states,
    grouped,
    getItemId,
    getItemState,
    getItemLabel,
    stateMap,
    selectedIds,
    isSelected,
    canTransition,
    isItemMovable,
    moveItem,
    moveSelected,
    getMovableSelected,
    kanbanItems,
    kanbanLoadMore,
  } = board;

  // Prop loadMore (bila diisi) menang atas kanbanLoadMore dari provider.
  const resolvedLoadMore = loadMore ?? kanbanLoadMore;

  const [activeId, setActiveId] = useState<string | null>(null);
  // Kolom yang sedang di-hover saat drag — dipakai indikator melayang.
  const [overStateId, setOverStateId] = useState<WorkflowStateId | null>(null);
  const [visibleCounts, setVisibleCounts] = useState<Record<string, number>>({});
  const [collapsedStates, setCollapsedStates] = useState<Record<string, boolean>>(() => {
    // Preferensi collapse dipersist per browser bila storage key diberikan.
    if (collapseStorageKey && typeof window !== "undefined") {
      try {
        const stored = window.localStorage.getItem(collapseStorageKey);
        if (stored) return JSON.parse(stored) as Record<string, boolean>;
      } catch {
        // storage tidak tersedia / korup — pakai default state
      }
    }
    return Object.fromEntries(states.filter((state) => state.collapsible).map((state) => [state.id, state.defaultCollapsed ?? false]));
  });

  // Reset limit render ketika data berubah (filter/search berganti).
  useEffect(() => {
    setVisibleCounts({});
  }, [kanbanItems]);

  // Jarak aktivasi 6px supaya klik biasa tetap membuka detail item.
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const toggleCollapse = (stateId: WorkflowStateId) =>
    setCollapsedStates((prev) => {
      const next = { ...prev, [stateId]: !prev[stateId] };
      if (collapseStorageKey && typeof window !== "undefined") {
        try {
          window.localStorage.setItem(collapseStorageKey, JSON.stringify(next));
        } catch {
          // abaikan bila storage penuh/di-block
        }
      }
      return next;
    });

  const activeItem = useMemo(
    () => (activeId ? kanbanItems.find((item) => getItemId(item) === activeId) : undefined),
    [activeId, kanbanItems, getItemId],
  );
  // Multi drag: kartu yang di-drag bagian dari selection → semua ikut pindah.
  const isMultiDrag = !!activeId && selectedIds.has(activeId) && selectedIds.size > 1;

  // Kolom target valid untuk drag yang sedang berlangsung (rule workflow).
  const isValidDropTarget = (target: WorkflowStateId) => {
    if (!activeItem) return false;
    if (isMultiDrag) return getMovableSelected(target).length > 0;
    return canTransition(getItemState(activeItem), target);
  };

  const handleDragStart = (event: DragStartEvent) => setActiveId(event.active.id as string);
  const handleDragOver = (event: DragOverEvent) => setOverStateId((event.over?.id as WorkflowStateId) ?? null);

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    setOverStateId(null);
    const { active, over } = event;
    if (!over) return;
    const item = kanbanItems.find((candidate) => getItemId(candidate) === active.id);
    if (!item) return;
    const target = over.id as WorkflowStateId;
    if (selectedIds.has(active.id as string) && selectedIds.size > 1) {
      moveSelected(target);
      return;
    }
    moveItem(item, target);
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={() => {
        setActiveId(null);
        setOverStateId(null);
      }}
    >
      <div className={cn("flex gap-3 overflow-x-auto pb-2", className)}>
        {states.map((state) => {
          const stateItems = grouped.get(state.id) ?? [];

          // Mode server: render semua item loaded, "muat lagi" = event ke app.
          // Mode client: batasi render per chunk, "muat lagi" = naikkan limit.
          const isServerMode = !!resolvedLoadMore;
          const visible = isServerMode ? stateItems.length : (visibleCounts[state.id] ?? columnChunk);
          const serverTotal = resolvedLoadMore?.getTotal?.(state.id);
          const isLoadingMore = resolvedLoadMore?.isLoading?.(state.id) ?? false;
          const remaining = isServerMode
            ? serverTotal !== undefined
              ? serverTotal - stateItems.length
              : undefined
            : stateItems.length - visible;

          const loadMoreAction = resolvedLoadMore
            ? resolvedLoadMore.hasMore(state.id)
              ? {
                  label: isLoadingMore
                    ? "Memuat…"
                    : remaining !== undefined && remaining > 0
                      ? `Muat lagi · ${remaining} tersisa`
                      : "Muat lagi",
                  disabled: isLoadingMore,
                  onClick: () => resolvedLoadMore.onLoadMore(state.id),
                }
              : undefined
            : stateItems.length > visible
              ? {
                  label: `Muat ${Math.min(columnChunk, stateItems.length - visible)} lagi · ${stateItems.length - visible} tersisa`,
                  onClick: () => setVisibleCounts((prev) => ({ ...prev, [state.id]: (prev[state.id] ?? columnChunk) + columnChunk })),
                }
              : undefined;

          return (
            <KanbanColumn
              key={state.id}
              state={state}
              count={serverTotal ?? stateItems.length}
              isEmpty={stateItems.length === 0}
              collapsed={!!state.collapsible && !!collapsedStates[state.id]}
              droppable={!activeId || isValidDropTarget(state.id)}
              onToggleCollapse={state.collapsible ? () => toggleCollapse(state.id) : undefined}
              loadMore={loadMoreAction}
              minHeight={columnMinHeight}
            >
              {stateItems.slice(0, visible).map((item) => {
                const id = getItemId(item);
                return (
                  <DraggableCard key={id} id={id} disabled={!isItemMovable(item)}>
                    {renderItem(item, { selected: isSelected(id), dragging: false })}
                  </DraggableCard>
                );
              })}
            </KanbanColumn>
          );
        })}
      </div>

      <DragOverlay>
        {activeItem && (
          <div className="relative rotate-2 shadow-xl">
            {/* Efek tumpukan + badge jumlah saat multi drag. */}
            {isMultiDrag && (
              <>
                <div className="absolute inset-0 -z-10 translate-x-1.5 translate-y-1.5 rotate-2 rounded-xl border bg-background shadow-md" />
                <span className="absolute -right-2 -top-2 z-10 flex size-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground shadow">
                  {selectedIds.size}
                </span>
              </>
            )}
            {renderItem(activeItem, { selected: isSelected(getItemId(activeItem)), dragging: true })}
          </div>
        )}
      </DragOverlay>

      {/* Indikator drag melayang di bawah layar: siapa yang dipindah dan ke
          kolom mana kartu akan mendarat (board bisa discroll sehingga judul
          kolom sering tertutup). */}
      {activeItem && (
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
          <div className="flex items-center gap-2 rounded-full bg-gray-900/95 px-4 py-2 text-xs text-white shadow-xl backdrop-blur">
            {isMultiDrag ? (
              <span className="font-semibold">{selectedIds.size} item terpilih</span>
            ) : (
              <>
                <span className="max-w-[200px] truncate font-semibold">{getItemLabel(activeItem)}</span>
                <span className="text-gray-400">{stateMap.get(getItemState(activeItem))?.label}</span>
              </>
            )}
            <ArrowRightIcon className="size-3.5 shrink-0 text-gray-400" />
            {overStateId && isValidDropTarget(overStateId) ? (
              <span className="flex items-center gap-1.5 font-semibold">
                <span className={cn("size-2 rounded-full", stateMap.get(overStateId)?.accentClassName ?? "bg-gray-400")} />
                {stateMap.get(overStateId)?.label}
              </span>
            ) : overStateId ? (
              <span className="text-red-300">tidak diizinkan workflow</span>
            ) : (
              <span className="text-gray-400">geser ke kolom tujuan…</span>
            )}
          </div>
        </div>
      )}
    </DndContext>
  );
};
