/* eslint-disable @typescript-eslint/no-explicit-any */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

export type WorkflowStateId = string;

export type WorkflowState = {
  id: WorkflowStateId;
  label: string;
  /** Warna dot/aksen kolom kanban, mis. "bg-blue-500". */
  accentClassName?: string;
  /** Kelas badge state di list/grid, mis. "border-blue-200 bg-blue-50 text-blue-700". */
  badgeClassName?: string;
  /** State final: item di state ini tidak bisa dipindahkan lagi. */
  locked?: boolean;
  /**
   * Id state tujuan yang diizinkan dari state ini (rule workflow).
   * Default: boleh pindah ke semua state lain.
   */
  allowedTargets?: WorkflowStateId[];
  /** Kolom kanban bisa dilipat (collapse). */
  collapsible?: boolean;
  /** Kondisi awal kolom terlipat. */
  defaultCollapsed?: boolean;
};

export type WorkflowViewMode = "kanban" | "grid" | "list";

/**
 * Kontrak load-more per kolom kanban (mode server). Aplikasi meng-append
 * hasil fetch tiap kolom ke source kanban (mis. flatten pages dari
 * `useInfiniteQuery` per state; tanstack/refine/fetch bebas), dan item baru
 * otomatis masuk kolomnya via `getItemState`. Komponen hanya me-raise event
 * `onLoadMore(stateId)`, tidak pernah fetch sendiri.
 */
export type WorkflowKanbanLoadMore = {
  /** Masih ada data berikutnya di server untuk kolom ini? */
  hasMore: (stateId: WorkflowStateId) => boolean;
  /** Raise event muat halaman berikutnya untuk kolom ini. */
  onLoadMore: (stateId: WorkflowStateId) => void;
  /** Kolom sedang memuat — tombol disabled + label "Memuat…". */
  isLoading?: (stateId: WorkflowStateId) => boolean;
  /** Total item di server per kolom — dipakai badge count & hint sisa. */
  getTotal?: (stateId: WorkflowStateId) => number | undefined;
};

/**
 * Pagination untuk view grid/list — komponen hanya me-raise event
 * onPageChange; mekanisme fetch (react-query, refine, fetch manual)
 * sepenuhnya urusan aplikasi.
 *
 * Dua pattern integrasi dengan kanban:
 * - Satu source: `items` = dataset akumulatif bersama; pagination grid/list
 *   cuma window client-side di atasnya (`pageCount` dari `items.length`,
 *   clamp `page` saat pageCount berubah).
 * - Source terpisah: `items` = page aktif hasil offset query server-side
 *   (lintas stage, bebas sort/filter), sementara kanban memakai
 *   `kanbanItems` + `kanbanLoadMore` (infinite per kolom). Selection tetap
 *   by-id sehingga bertahan lintas view/page.
 */
export type WorkflowPagination = {
  /** Halaman aktif, 0-based (mengikuti SharedPagination). */
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
};

export type WorkflowBoardContextValue<T> = {
  items: T[];
  /** Source data kanban — `kanbanItems` bila diberikan, selain itu `items`. */
  kanbanItems: T[];
  /** Load-more per kolom kanban (mode server) — dikonsumsi WorkflowKanbanView. */
  kanbanLoadMore?: WorkflowKanbanLoadMore;
  states: WorkflowState[];
  stateMap: Map<WorkflowStateId, WorkflowState>;
  /** Item tergrup per state (dari source kanban) — dipakai kanban. */
  grouped: Map<WorkflowStateId, T[]>;
  getItemId: (item: T) => string;
  getItemState: (item: T) => WorkflowStateId;
  getItemLabel: (item: T) => string;
  onItemClick?: (item: T) => void;
  disabled: boolean;
  isMutating: boolean;
  viewMode: WorkflowViewMode;
  setViewMode: (mode: WorkflowViewMode) => void;
  pagination?: WorkflowPagination;
  // ── Multi-select ──
  selectedIds: Set<string>;
  selectedItems: T[];
  isSelected: (id: string) => boolean;
  isItemSelectable: (item: T) => boolean;
  toggleSelect: (id: string) => void;
  /** Toggle semua id: bila semuanya sudah terpilih → batal pilih semua. */
  toggleSelectAll: (ids: string[]) => void;
  clearSelection: () => void;
  // ── Rule workflow ──
  /** Apakah pindah state from → to diizinkan oleh rule workflow. */
  canTransition: (from: WorkflowStateId, to: WorkflowStateId) => boolean;
  /** Apakah item masih boleh dipindahkan (rule + canMoveItem + disabled). */
  isItemMovable: (item: T) => boolean;
  /** Item terpilih yang diizinkan pindah ke state target. */
  getMovableSelected: (target: WorkflowStateId) => T[];
  /** Pindahkan 1 item — tervalidasi rule, lalu raise onMoveItems. */
  moveItem: (item: T, target: WorkflowStateId) => void;
  /** Pindahkan semua item terpilih yang lolos rule ke state target. */
  moveSelected: (target: WorkflowStateId) => void;
};

const WorkflowBoardContext = createContext<WorkflowBoardContextValue<any> | null>(null);

export const useWorkflowBoard = <T,>(): WorkflowBoardContextValue<T> => {
  const context = useContext(WorkflowBoardContext);
  if (!context) throw new Error("useWorkflowBoard harus dipakai di dalam <WorkflowBoardProvider>");
  return context as WorkflowBoardContextValue<T>;
};

type WorkflowBoardProviderProps<T> = {
  /** Data yang akan digrup per state via getItemState. */
  items: T[];
  /**
   * Source data terpisah untuk kanban (dataset akumulatif per kolom) —
   * dipakai bila table/grid punya offset query server-side sendiri sementara
   * kanban pakai infinite query per kolom. Default: memakai `items`.
   */
  kanbanItems?: T[];
  /** Load-more per kolom kanban — cukup didefinisikan sekali di provider. */
  kanbanLoadMore?: WorkflowKanbanLoadMore;
  /** Definisi state workflow + rule transisi antar state. */
  states: WorkflowState[];
  getItemId: (item: T) => string;
  /** Menentukan item masuk ke state workflow yang mana. */
  getItemState: (item: T) => WorkflowStateId;
  /** Label item untuk indikator drag & aksesibilitas; default getItemId. */
  getItemLabel?: (item: T) => string;
  /**
   * Event pindah state (drag & drop, select per baris, maupun bulk bar).
   * Items sudah terfilter sesuai rule — aplikasi tinggal eksekusi mutasi.
   */
  onMoveItems: (items: T[], target: WorkflowState) => void;
  /** Klik item/baris — mis. buka detail. */
  onItemClick?: (item: T) => void;
  /** Filter tambahan per item di luar rule state (mis. kuota penuh). */
  canMoveItem?: (item: T) => boolean;
  /** Filter item yang boleh diseleksi; default semua boleh. */
  canSelectItem?: (item: T) => boolean;
  /** Matikan semua perpindahan (mis. di luar jadwal seleksi). */
  disabled?: boolean;
  /** Sedang mutasi — kontrol interaktif dinonaktifkan sementara. */
  isMutating?: boolean;
  defaultViewMode?: WorkflowViewMode;
  /** Controlled view mode (opsional). */
  viewMode?: WorkflowViewMode;
  onViewModeChange?: (mode: WorkflowViewMode) => void;
  /** Pagination view grid/list — hanya raise event, fetch urusan aplikasi. */
  pagination?: WorkflowPagination;
  children: ReactNode;
};

/**
 * Provider workflow selection board: menggrup data per state, menyimpan
 * multi-select, dan menegakkan rule transisi workflow (allowedTargets/locked)
 * untuk semua view (kanban, grid, list) dan bulk bar di dalamnya.
 */
export const WorkflowBoardProvider = <T,>({
  items,
  kanbanItems: kanbanItemsProp,
  kanbanLoadMore,
  states,
  getItemId,
  getItemState,
  getItemLabel,
  onMoveItems,
  onItemClick,
  canMoveItem,
  canSelectItem,
  disabled = false,
  isMutating = false,
  defaultViewMode = "kanban",
  viewMode: viewModeProp,
  onViewModeChange,
  pagination,
  children,
}: WorkflowBoardProviderProps<T>) => {
  const [internalViewMode, setInternalViewMode] = useState<WorkflowViewMode>(defaultViewMode);
  const viewMode = viewModeProp ?? internalViewMode;

  const setViewMode = useCallback(
    (mode: WorkflowViewMode) => {
      setInternalViewMode(mode);
      onViewModeChange?.(mode);
    },
    [onViewModeChange],
  );

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const stateMap = useMemo(() => new Map(states.map((state) => [state.id, state])), [states]);

  // Source kanban: dataset akumulatif sendiri bila diberikan, else items.
  const kanbanItems = kanbanItemsProp ?? items;

  // Union kedua source (dedupe by id) — dipakai resolusi selection lintas
  // view: item terpilih di kanban tetap dikenali walau belum tampil di page
  // table yang aktif, dan sebaliknya.
  const unionItems = useMemo(() => {
    if (!kanbanItemsProp) return items;
    const seen = new Set<string>();
    const union: T[] = [];
    for (const item of [...kanbanItemsProp, ...items]) {
      const id = getItemId(item);
      if (!seen.has(id)) {
        seen.add(id);
        union.push(item);
      }
    }
    return union;
  }, [kanbanItemsProp, items, getItemId]);

  const grouped = useMemo(() => {
    const map = new Map<WorkflowStateId, T[]>(states.map((state) => [state.id, [] as T[]]));
    kanbanItems.forEach((item) => {
      const stateId = getItemState(item);
      if (!map.has(stateId)) map.set(stateId, []);
      map.get(stateId)?.push(item);
    });
    return map;
  }, [kanbanItems, states, getItemState]);

  const canTransition = useCallback(
    (from: WorkflowStateId, to: WorkflowStateId) => {
      if (from === to) return false;
      const fromState = stateMap.get(from);
      if (!fromState || !stateMap.has(to) || fromState.locked) return false;
      return fromState.allowedTargets ? fromState.allowedTargets.includes(to) : true;
    },
    [stateMap],
  );

  const isItemMovable = useCallback(
    (item: T) => {
      if (disabled) return false;
      if (canMoveItem && !canMoveItem(item)) return false;
      const from = getItemState(item);
      return states.some((state) => canTransition(from, state.id));
    },
    [disabled, canMoveItem, getItemState, states, canTransition],
  );

  const isItemSelectable = useCallback((item: T) => (canSelectItem ? canSelectItem(item) : true), [canSelectItem]);

  // Selection by-id: item terpilih bisa saja tidak tampil di view/page aktif
  // (mis. dipilih di kanban lalu pindah ke table page lain) — tetap dihitung
  // selama masih resolvable dari salah satu source.
  const selectedItems = useMemo(() => unionItems.filter((item) => selectedIds.has(getItemId(item))), [unionItems, selectedIds, getItemId]);

  const isSelected = useCallback((id: string) => selectedIds.has(id), [selectedIds]);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback((ids: string[]) => {
    setSelectedIds((prev) => {
      const allSelected = ids.length > 0 && ids.every((id) => prev.has(id));
      const next = new Set(prev);
      if (allSelected) ids.forEach((id) => next.delete(id));
      else ids.forEach((id) => next.add(id));
      return next;
    });
  }, []);

  const clearSelection = useCallback(() => setSelectedIds(new Set()), []);

  const getMovableSelected = useCallback(
    (target: WorkflowStateId) => selectedItems.filter((item) => isItemMovable(item) && canTransition(getItemState(item), target)),
    [selectedItems, isItemMovable, canTransition, getItemState],
  );

  const moveItem = useCallback(
    (item: T, target: WorkflowStateId) => {
      const targetState = stateMap.get(target);
      if (!targetState || !isItemMovable(item) || !canTransition(getItemState(item), target)) return;
      onMoveItems([item], targetState);
    },
    [stateMap, isItemMovable, canTransition, getItemState, onMoveItems],
  );

  const moveSelected = useCallback(
    (target: WorkflowStateId) => {
      const targetState = stateMap.get(target);
      if (!targetState) return;
      const movable = getMovableSelected(target);
      if (movable.length === 0) return;
      onMoveItems(movable, targetState);
    },
    [stateMap, getMovableSelected, onMoveItems],
  );

  const value: WorkflowBoardContextValue<T> = {
    items,
    kanbanItems,
    kanbanLoadMore,
    states,
    stateMap,
    grouped,
    getItemId,
    getItemState,
    getItemLabel: getItemLabel ?? getItemId,
    onItemClick,
    disabled,
    isMutating,
    viewMode,
    setViewMode,
    pagination,
    selectedIds,
    selectedItems,
    isSelected,
    isItemSelectable,
    toggleSelect,
    toggleSelectAll,
    clearSelection,
    canTransition,
    isItemMovable,
    getMovableSelected,
    moveItem,
    moveSelected,
  };

  return <WorkflowBoardContext.Provider value={value}>{children}</WorkflowBoardContext.Provider>;
};
