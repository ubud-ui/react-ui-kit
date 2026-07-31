# Workflow Board (Kanban / Grid / List)

Sistem board multi-view untuk proses berbasis tahapan (mis. seleksi kandidat): satu `WorkflowBoardProvider` + tiga view (`WorkflowKanbanView`, `WorkflowGridView`, `WorkflowListView`), multi-select lintas view, drag & drop, rule transisi, dan bulk bar. Komponen **tidak pernah fetch data sendiri** — semua interaksi (pindah state, paging, load-more) hanya me-raise event ke aplikasi.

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

## 1. Konsep & struktur dasar

`WorkflowBoardProvider` menerima satu dataset `items`, daftar `states` (kolom/tahap beserta rule-nya), dan accessor data. Provider menggrup item per state via `getItemState`, menyimpan multi-select, dan menegakkan rule transisi untuk semua view di dalamnya.

```tsx
const STATES: WorkflowState[] = [
  { id: "applied",   label: "Dilamar",   allowedTargets: ["interview", "rejected"] },
  { id: "interview", label: "Wawancara" },              // tanpa allowedTargets → boleh ke semua
  { id: "accepted",  label: "Diterima",  locked: true }, // final: tidak bisa dipindah lagi
  { id: "rejected",  label: "Ditolak",   allowedTargets: ["applied", "interview"],
    collapsible: true, defaultCollapsed: true },         // kolom kanban bisa dilipat
];

<WorkflowBoardProvider<Candidate>
  items={candidates}                       // SATU source data untuk semua view
  states={STATES}
  getItemId={(c) => c.id}
  getItemState={(c) => c.stage}            // menentukan item masuk kolom mana
  getItemLabel={(c) => c.name}             // label di indikator drag
  onItemClick={(c) => openDetail(c)}
  onMoveItems={(moved, target) => {
    // Dipanggil dari drag & drop, Select per-item, maupun bulk bar.
    // `moved` SUDAH terfilter rule — tinggal panggil mutasi backend.
    mutate({ ids: moved.map((c) => c.id), stage: target.id });
  }}
>
  <WorkflowViewSwitcher />                 {/* toggle kanban / grid / list */}
  <WorkflowKanbanView renderItem={(c, { selected }) => <MyCard ... />} />
  <WorkflowBulkBar />                      {/* floating bar multi-select */}
</WorkflowBoardProvider>
```

## 2. Rule workflow

Rule dideklarasikan per state dan ditegakkan di satu tempat di provider, sehingga semua affordance UI konsisten otomatis: kolom kanban yang bukan target valid menolak drop, opsi Select per-item di-disable, opsi bulk bar di-disable bila tidak ada item terpilih yang lolos, dan indikator drag menampilkan "tidak diizinkan workflow".

```tsx
// Per state:
allowedTargets?: string[]  // dari state ini boleh pindah ke mana saja (default: semua)
locked?: boolean           // state final — item di dalamnya tidak bisa dipindah/di-drag

// Guard per item (opsional, di provider) — untuk permission/kondisi data:
<WorkflowBoardProvider
  canMoveItem={(c) => userCanProcess && !c.isFrozen}   // item boleh dipindah?
  canSelectItem={(c) => c.stage !== "accepted"}        // item boleh di-multi-select?
  disabled={!userCanProcess}                           // matikan semua interaksi pindah
  isMutating={moveMutation.isPending}                  // disable aksi saat mutasi jalan
/>
```

## 3. View kanban, grid, list & multi-select

Ketiga view membaca provider yang sama, jadi selection & rule tetap konsisten saat pindah mode. Untuk kartu kanban/grid, gunakan `WorkflowSelectAvatar` (avatar merangkap checkbox ala Gmail); list view sudah punya kolom checkbox + select-all otomatis.

```tsx
// KANBAN — drag & drop (multi-drag bila kartu yang di-drag sedang terpilih)
<WorkflowKanbanView<Candidate>
  renderItem={(c, { selected, dragging }) => <MyCard candidate={c} selected={selected} />}
  columnChunk={10}                              // mode client: limit render per kolom
  collapseStorageKey="app_selection_collapsed"  // persist collapse di localStorage
/>

// GRID — kartu full + WorkflowStateSelect / WorkflowStateBadge per item
<WorkflowGridView<Candidate>
  items={pagedItems}                        // opsional: window hasil paging
  renderItem={(c, { selected }) => <MyCard key={c.id} candidate={c} selected={selected} />}
/>

// LIST — kolom checkbox & kolom status otomatis, tinggal definisikan kolom data
<WorkflowListView<Candidate>
  items={pagedItems}
  stateHeader="Tahap"
  columns={[
    { id: "name", header: "Kandidat", cell: (c) => <NameCell candidate={c} /> },
    { id: "position", header: "Posisi", cell: (c) => c.position },
  ]}
/>

// Di dalam kartu: avatar = tombol select (klik tidak membuka detail)
<WorkflowSelectAvatar item={candidate}>
  <Avatar>...</Avatar>
</WorkflowSelectAvatar>
```

## 4. Source data: satu query bersama vs query terpisah per view

**Pattern A — satu source (paling sederhana):** `items` provider adalah **dataset akumulatif** — semua data yang sudah ke-fetch, dari query yang sama. Pagination grid/list hanyalah _window client-side_ di atas dataset itu. Jangan lupa clamp `page` karena `pageCount` bisa berubah saat data bertambah / item pindah state.

```tsx
const PAGE_SIZE = 10;
const [page, setPage] = useState(0);

const pageCount = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
const safePage  = Math.min(page, pageCount - 1);            // clamp!
const paged     = items.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

<WorkflowBoardProvider
  items={items}                            // dataset penuh → kanban & rule
  pagination={{ page: safePage, pageCount, onPageChange: setPage }}
>
  ...
  <WorkflowGridView items={paged} ... />   {/* window → grid/list */}
  <WorkflowListView items={paged} ... />
</WorkflowBoardProvider>
```

**Pattern B — query terpisah per view:** dipakai bila table/grid butuh paging/sort/filter **server-side lintas stage** sehingga tidak bisa dilayani dari data akumulatif kanban. Provider menerima **dua source** sekaligus: `items` untuk grid/list (page yang aktif saja) dan `kanbanItems` + `kanbanLoadMore` untuk kanban — handling state cukup di satu tempat, tanpa remount.

```tsx
const [page, setPage] = useState(0);

// Query kanban: infinite per kolom (lihat bagian 5) → kanbanItems
// Query table/grid: offset server-side, bebas sort/filter lintas stage
const { data: tablePage } = useQuery({
  queryKey: ["candidates-table", page, sorters, filters],
  queryFn: () => fetchCandidates({ page, size: 10, sorters, filters }),
});

<WorkflowBoardProvider
  items={tablePage?.rows ?? []}             // source grid/list: page aktif
  kanbanItems={kanbanItems}                 // source kanban: akumulatif per kolom
  kanbanLoadMore={{                         // load-more kanban, sekali di provider
    hasMore:    (id) => byStage[id].hasNextPage ?? false,
    isLoading:  (id) => byStage[id].isFetchingNextPage,
    getTotal:   (id) => byStage[id].data?.pages[0]?.total,
    onLoadMore: (id) => byStage[id].fetchNextPage(),
  }}
  pagination={{
    page,
    pageCount: Math.ceil((tablePage?.total ?? 0) / 10),
    onPageChange: setPage,                  // page berikutnya = refetch server
  }}
>
  ...
  <WorkflowGridView ... />                  {/* tanpa prop items → pakai items provider */}
</WorkflowBoardProvider>
```

> **Selection lintas source:** selection disimpan **by-id** dan diresolve dari union kedua source. Item terpilih di kanban tetap terhitung di bulk bar walau tidak tampak di page table aktif. Setelah mutasi pindah state, invalidate query kanban (kolom asal & tujuan) _dan_ query table sekaligus supaya kedua source tetap sinkron.

## 5. Server mode: tanstack react-query infinite queries

Pattern paling rapi untuk kanban dengan data besar: **satu** `useInfiniteQuery` **per kolom/state**, lalu flatten semua pages jadi source kanban.

```tsx
const STAGE_IDS = ["applied", "interview", "accepted", "rejected"] as const;

// Jumlah state statis → aman memanggil hook dalam loop (urutan stabil).
const queries = STAGE_IDS.map((stage) =>
  useInfiniteQuery({
    queryKey: ["candidates", stage],
    queryFn: ({ pageParam }) => fetchCandidates({ stage, page: pageParam, size: 10 }),
    initialPageParam: 0,
    getNextPageParam: (last) => (last.hasNext ? last.page + 1 : undefined),
  }),
);
const byStage = Object.fromEntries(STAGE_IDS.map((s, i) => [s, queries[i]]));

// Source kanban: gabungan semua pages semua kolom.
const kanbanItems = useMemo(
  () => queries.flatMap((q) => q.data?.pages.flatMap((p) => p.rows) ?? []),
  [queries],
);

// Mutasi pindah state: invalidate hanya kolom asal & tujuan.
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

> Perhitungan "N tersisa" pada tombol load-more: `remaining = getTotal(stateId) − jumlah item loaded kolom itu`. Bila backend tidak mengembalikan total, jangan isi `getTotal` — label jadi "Muat lagi" dan keputusan ada/tidaknya data sepenuhnya dari `hasMore`.

## 6. Server mode: fetch biasa dengan append manual

Tanpa library query pun sama saja: simpan dataset akumulatif + posisi page per state di React state, lalu append hasil fetch.

```tsx
const [items, setItems] = useState<Candidate[]>([]);
const [meta, setMeta] = useState<Record<string, { page: number; total: number }>>({});
const [loading, setLoading] = useState<Set<string>>(new Set());

const loadStage = async (stage: string) => {
  setLoading((prev) => new Set(prev).add(stage));
  try {
    const nextPage = (meta[stage]?.page ?? -1) + 1;
    const res = await fetch(`/api/candidates?stage=${stage}&page=${nextPage}&size=10`).then((r) => r.json());

    setItems((prev) => [...prev, ...res.rows]);   // append ke SATU source
    setMeta((prev) => ({ ...prev, [stage]: { page: nextPage, total: res.total } }));
  } finally {
    setLoading((prev) => { const n = new Set(prev); n.delete(stage); return n; });
  }
};

useEffect(() => { STAGE_IDS.forEach(loadStage); }, []);   // initial load per kolom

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

Kontraknya identik — `useInfiniteList` per state, mapping 1:1 ke `kanbanLoadMore`:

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

## 8. Bulk bar & aksi custom

`WorkflowBulkBar` muncul otomatis saat ada item terpilih. Select tujuannya mengikuti rule workflow: state yang tidak bisa menerima satupun item terpilih di-disable, dan bila hanya sebagian yang lolos rule muncul hint `(n)`. Slot `children` untuk aksi custom yang membaca selection dari provider.

```tsx
<WorkflowBulkBar
  movePlaceholder="Pindahkan ke tahap..."
  hideMoveAction={!userCanProcess} // sembunyikan aksi pindah bila tanpa izin
>
  <CompareButton /> {/* aksi custom */}
</WorkflowBulkBar>;

// Aksi custom membaca selection via hook:
const CompareButton = () => {
  const { selectedItems, clearSelection } = useWorkflowBoard<Candidate>();
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={selectedItems.length < 2 || selectedItems.length > 4}
      onClick={() => openCompare(selectedItems)}
    >
      Bandingkan
    </Button>
  );
};
```

## Catatan

- Demo live lengkap (kanban/grid/list, bulk bar, load-more dengan latency simulasi): playground → section **Workflow Board**.
- Untuk tabel data biasa tanpa workflow → lihat [Table & Pagination](./table-pagination.md).
