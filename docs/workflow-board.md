# Workflow Board (Kanban / Grid / List)

A multi-view board system for stage-based processes (e.g. candidate selection): one `WorkflowBoardProvider` + three views (`WorkflowKanbanView`, `WorkflowGridView`, `WorkflowListView`), cross-view multi-select, drag & drop, transition rules, and a bulk bar. The components **never fetch data themselves** — every interaction (state change, paging, load-more) only raises an event to the application.

## Import

```tsx
import {
  useWorkflowBoard,
  WorkflowBoardProvider,
  WorkflowBulkBar,
  WorkflowGridView,
  WorkflowKanbanView,
  WorkflowListView,
  WorkflowSelectAvatar,
  WorkflowStateBadge,
  WorkflowStateSelect,
  WorkflowViewSwitcher,
  type WorkflowState,
} from "@ubud-ui/react-ui-kit";
```

## 1. Concept & basic structure

`WorkflowBoardProvider` takes a single `items` dataset, a list of `states` (columns/stages with their rules), and data accessors. The provider groups items per state via `getItemState`, holds the multi-select, and enforces the transition rules for every view inside it.

```tsx
const STATES: WorkflowState[] = [
  { id: "applied",   label: "Applied",   allowedTargets: ["interview", "rejected"] },
  { id: "interview", label: "Interview" },               // without allowedTargets → may move anywhere
  { id: "accepted",  label: "Accepted",  locked: true }, // final: can no longer be moved
  { id: "rejected",  label: "Rejected",  allowedTargets: ["applied", "interview"],
    collapsible: true, defaultCollapsed: true },         // the kanban column can be collapsed
];

<WorkflowBoardProvider<Candidate>
  items={candidates}                       // ONE data source for every view
  states={STATES}
  getItemId={(c) => c.id}
  getItemState={(c) => c.stage}            // determines which column an item belongs to
  getItemLabel={(c) => c.name}             // label shown in the drag indicator
  onItemClick={(c) => openDetail(c)}
  onMoveItems={(moved, target) => {
    // Called from drag & drop, the per-item Select, and the bulk bar alike.
    // `moved` is ALREADY filtered by the rules — just call your backend mutation.
    mutate({ ids: moved.map((c) => c.id), stage: target.id });
  }}
>
  <WorkflowViewSwitcher />                 {/* toggle kanban / grid / list */}
  <WorkflowKanbanView renderItem={(c, { selected }) => <MyCard ... />} />
  <WorkflowBulkBar />                      {/* floating multi-select bar */}
</WorkflowBoardProvider>
```

## 2. Workflow rules

Rules are declared per state and enforced in a single place in the provider, so every UI affordance stays consistent automatically: kanban columns that aren't valid targets reject the drop, per-item Select options are disabled, bulk bar options are disabled when no selected item passes the rule, and the drag indicator shows "not allowed by workflow".

```tsx
// Per state:
allowedTargets?: string[]  // where items in this state may move (default: anywhere)
locked?: boolean           // final state — items inside cannot be moved/dragged

// Per-item guards (optional, on the provider) — for permissions/data conditions:
<WorkflowBoardProvider
  canMoveItem={(c) => userCanProcess && !c.isFrozen}   // may this item be moved?
  canSelectItem={(c) => c.stage !== "accepted"}        // may this item be multi-selected?
  disabled={!userCanProcess}                           // disable all move interactions
  isMutating={moveMutation.isPending}                  // disable actions while a mutation runs
/>
```

## 3. Kanban, grid & list views + multi-select

All three views read the same provider, so selection & rules stay consistent when switching modes. For kanban/grid cards, use `WorkflowSelectAvatar` (a Gmail-style avatar that doubles as a checkbox); the list view already has an automatic checkbox column + select-all.

```tsx
// KANBAN — drag & drop (multi-drag when the dragged card is part of the selection)
<WorkflowKanbanView<Candidate>
  renderItem={(c, { selected, dragging }) => <MyCard candidate={c} selected={selected} />}
  columnChunk={10}                              // client mode: render limit per column
  collapseStorageKey="app_selection_collapsed"  // persist collapse state in localStorage
/>

// GRID — full cards + WorkflowStateSelect / WorkflowStateBadge per item
<WorkflowGridView<Candidate>
  items={pagedItems}                        // optional: the paged window
  renderItem={(c, { selected }) => <MyCard key={c.id} candidate={c} selected={selected} />}
/>

// LIST — automatic checkbox & status columns, you only define the data columns
<WorkflowListView<Candidate>
  items={pagedItems}
  stateHeader="Stage"
  columns={[
    { id: "name", header: "Candidate", cell: (c) => <NameCell candidate={c} /> },
    { id: "position", header: "Position", cell: (c) => c.position },
  ]}
/>

// Inside a card: the avatar acts as the select button (clicking it doesn't open the detail)
<WorkflowSelectAvatar item={candidate}>
  <Avatar>...</Avatar>
</WorkflowSelectAvatar>
```

## 4. Data source: one shared query vs a separate query per view

**Pattern A — a single source (simplest):** the provider's `items` is an **accumulative dataset** — everything fetched so far, from the same query. Grid/list pagination is merely a _client-side window_ over that dataset. Don't forget to clamp `page`, because `pageCount` can change as data grows / items move between states.

```tsx
const PAGE_SIZE = 10;
const [page, setPage] = useState(0);

const pageCount = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
const safePage  = Math.min(page, pageCount - 1);            // clamp!
const paged     = items.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

<WorkflowBoardProvider
  items={items}                            // full dataset → kanban & rules
  pagination={{ page: safePage, pageCount, onPageChange: setPage }}
>
  ...
  <WorkflowGridView items={paged} ... />   {/* window → grid/list */}
  <WorkflowListView items={paged} ... />
</WorkflowBoardProvider>
```

**Pattern B — a separate query per view:** used when the table/grid needs **server-side paging/sorting/filtering across stages**, which the kanban's accumulative data can't serve. The provider accepts **two sources** at once: `items` for grid/list (only the active page) and `kanbanItems` + `kanbanLoadMore` for the kanban — state handling stays in one place, without remounting.

```tsx
const [page, setPage] = useState(0);

// Kanban query: infinite per column (see section 5) → kanbanItems
// Table/grid query: server-side offset, free to sort/filter across stages
const { data: tablePage } = useQuery({
  queryKey: ["candidates-table", page, sorters, filters],
  queryFn: () => fetchCandidates({ page, size: 10, sorters, filters }),
});

<WorkflowBoardProvider
  items={tablePage?.rows ?? []}             // grid/list source: the active page
  kanbanItems={kanbanItems}                 // kanban source: accumulative per column
  kanbanLoadMore={{                         // kanban load-more, declared once on the provider
    hasMore:    (id) => byStage[id].hasNextPage ?? false,
    isLoading:  (id) => byStage[id].isFetchingNextPage,
    getTotal:   (id) => byStage[id].data?.pages[0]?.total,
    onLoadMore: (id) => byStage[id].fetchNextPage(),
  }}
  pagination={{
    page,
    pageCount: Math.ceil((tablePage?.total ?? 0) / 10),
    onPageChange: setPage,                  // next page = server refetch
  }}
>
  ...
  <WorkflowGridView ... />                  {/* without an items prop → uses the provider's items */}
</WorkflowBoardProvider>
```

> **Selection across sources:** the selection is stored **by id** and resolved from the union of both sources. An item selected in the kanban still counts in the bulk bar even if it isn't visible on the active table page. After a state-change mutation, invalidate the kanban queries (source & target columns) _and_ the table query together so both sources stay in sync.

## 5. Server mode: tanstack react-query infinite queries

The cleanest pattern for a kanban with large datasets: **one** `useInfiniteQuery` **per column/state**, then flatten all pages into the kanban source.

```tsx
const STAGE_IDS = ["applied", "interview", "accepted", "rejected"] as const;

// The number of states is static → calling hooks in a loop is safe (stable order).
const queries = STAGE_IDS.map((stage) =>
  useInfiniteQuery({
    queryKey: ["candidates", stage],
    queryFn: ({ pageParam }) => fetchCandidates({ stage, page: pageParam, size: 10 }),
    initialPageParam: 0,
    getNextPageParam: (last) => (last.hasNext ? last.page + 1 : undefined),
  }),
);
const byStage = Object.fromEntries(STAGE_IDS.map((s, i) => [s, queries[i]]));

// Kanban source: all pages of all columns combined.
const kanbanItems = useMemo(
  () => queries.flatMap((q) => q.data?.pages.flatMap((p) => p.rows) ?? []),
  [queries],
);

// State-change mutation: invalidate only the source & target columns.
onMoveItems={(moved, target) => {
  moveMutation.mutate(
    { ids: moved.map((c) => c.id), stage: target.id },
    {
      onSuccess: () => {
        const sources = new Set(moved.map((c) => c.stage));
        [...sources, target.id].forEach((stage) =>
          queryClient.invalidateQueries({ queryKey: ["candidates", stage] }),
        );
      },
    },
  );
}}
```

> How the "N remaining" count on the load-more button works: `remaining = getTotal(stateId) − the number of items loaded in that column`. If the backend doesn't return a total, leave `getTotal` out — the label becomes "Load more" and whether more data exists is decided purely by `hasMore`.

## 6. Server mode: plain fetch with manual append

It works the same without a query library: keep the accumulative dataset + the per-state page position in React state, then append each fetch result.

```tsx
const [items, setItems] = useState<Candidate[]>([]);
const [meta, setMeta] = useState<Record<string, { page: number; total: number }>>({});
const [loading, setLoading] = useState<Set<string>>(new Set());

const loadStage = async (stage: string) => {
  setLoading((prev) => new Set(prev).add(stage));
  try {
    const nextPage = (meta[stage]?.page ?? -1) + 1;
    const res = await fetch(`/api/candidates?stage=${stage}&page=${nextPage}&size=10`).then((r) => r.json());

    setItems((prev) => [...prev, ...res.rows]);   // append into ONE source
    setMeta((prev) => ({ ...prev, [stage]: { page: nextPage, total: res.total } }));
  } finally {
    setLoading((prev) => { const n = new Set(prev); n.delete(stage); return n; });
  }
};

useEffect(() => { STAGE_IDS.forEach(loadStage); }, []);   // initial load per column

<WorkflowBoardProvider
  items={items}
  kanbanLoadMore={{
    hasMore:    (id) => items.filter((c) => c.stage === id).length < (meta[id]?.total ?? 0),
    isLoading:  (id) => loading.has(id),
    getTotal:   (id) => meta[id]?.total,
    onLoadMore: loadStage,
  }}
  ...
/>
```

## 7. Server mode: refine.dev (useInfiniteList)

The contract is identical — one `useInfiniteList` per state, mapped 1:1 onto `kanbanLoadMore`:

```tsx
const queries = STAGE_IDS.map((stage) =>
  useInfiniteList<Candidate>({
    resource: "candidates",
    filters: [{ field: "stage", operator: "eq", value: stage }],
    pagination: { pageSize: 10 },
  }),
);
const byStage = Object.fromEntries(STAGE_IDS.map((s, i) => [s, queries[i]]));

const items = useMemo(
  () => queries.flatMap((q) => q.data?.pages.flatMap((p) => p.data) ?? []),
  [queries],
);

kanbanLoadMore={{
  hasMore:    (id) => byStage[id].hasNextPage ?? false,
  isLoading:  (id) => byStage[id].isFetchingNextPage,
  getTotal:   (id) => byStage[id].data?.pages[0]?.total,
  onLoadMore: (id) => byStage[id].fetchNextPage(),
}}
```

## 8. Bulk bar & custom actions

`WorkflowBulkBar` appears automatically once items are selected. Its target Select follows the workflow rules: states that cannot accept a single selected item are disabled, and when only some of them pass the rules an `(n)` hint appears. The `children` slot is for custom actions that read the selection from the provider.

```tsx
<WorkflowBulkBar
  movePlaceholder="Move to stage..."
  hideMoveAction={!userCanProcess} // hide the move action when the user lacks permission
>
  <CompareButton /> {/* custom action */}
</WorkflowBulkBar>;

// A custom action reads the selection via the hook:
const CompareButton = () => {
  const { selectedItems, clearSelection } = useWorkflowBoard<Candidate>();
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={selectedItems.length < 2 || selectedItems.length > 4}
      onClick={() => openCompare(selectedItems)}
    >
      Compare
    </Button>
  );
};
```

## Notes

- Full live demo (kanban/grid/list, bulk bar, load-more with simulated latency): playground → **Workflow Board** section.
- For plain data tables without a workflow → see [Table & Pagination](./table-pagination.md).
