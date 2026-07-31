import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components";

/**
 * Dokumentasi pemakaian WorkflowBoard di playground — accordion collapsible
 * per topik supaya bisa langsung dibaca berdampingan dengan demo live-nya.
 * Fokus utama: kontrak event-driven & cara integrasi fetching data di app
 * nyata (tanstack infinite query, fetch manual append, refine.dev).
 */

const CodeBlock = ({ children }: { children: string }) => (
  <pre className="overflow-x-auto rounded-lg border bg-muted/50 p-3 text-xs leading-relaxed">
    <code>{children.trim()}</code>
  </pre>
);

const P = ({ children }: { children: React.ReactNode }) => <p className="text-xs leading-relaxed text-muted-foreground">{children}</p>;

export const WorkflowBoardDocs = () => (
  <div className="rounded-xl border bg-background px-4 py-1">
    <Accordion type="multiple">
      <AccordionItem value="konsep">
        <AccordionTrigger className="text-sm font-semibold">1. Konsep & struktur dasar</AccordionTrigger>
        <AccordionContent className="space-y-3">
          <P>
            Semua dimulai dari <b>WorkflowBoardProvider</b>: dia menerima satu dataset <code>items</code>, daftar <code>states</code>{" "}
            (kolom/tahap beserta rule-nya), dan accessor data. Provider menggrup item per state via <code>getItemState</code>, menyimpan
            multi-select, dan menegakkan rule transisi untuk semua view di dalamnya. Komponen <b>tidak pernah fetch data sendiri</b> — semua
            interaksi (pindah state, paging, load-more) hanya me-raise event ke aplikasi.
          </P>
          <CodeBlock>{`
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
    // \`moved\` SUDAH terfilter rule — tinggal panggil mutasi backend.
    mutate({ ids: moved.map((c) => c.id), stage: target.id });
  }}
>
  <WorkflowViewSwitcher />                 {/* toggle kanban / grid / list */}
  <WorkflowKanbanView renderItem={(c, { selected }) => <MyCard ... />} />
  <WorkflowBulkBar />                      {/* floating bar multi-select */}
</WorkflowBoardProvider>
          `}</CodeBlock>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="rule">
        <AccordionTrigger className="text-sm font-semibold">2. Rule workflow (allowedTargets, locked, guard per item)</AccordionTrigger>
        <AccordionContent className="space-y-3">
          <P>
            Rule dideklarasikan per state dan ditegakkan di satu tempat (<code>canTransition</code> di provider), sehingga semua affordance
            UI konsisten otomatis: kolom kanban yang bukan target valid menolak drop, opsi Select per-item di-disable, opsi bulk bar
            di-disable bila tidak ada item terpilih yang lolos, dan indikator drag menampilkan “tidak diizinkan workflow”.
          </P>
          <CodeBlock>{`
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
          `}</CodeBlock>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="views">
        <AccordionTrigger className="text-sm font-semibold">3. View kanban, grid, list & multi-select</AccordionTrigger>
        <AccordionContent className="space-y-3">
          <P>
            Ketiga view membaca provider yang sama, jadi selection & rule tetap konsisten saat pindah mode. Untuk kartu kanban/grid, gunakan{" "}
            <code>WorkflowSelectAvatar</code> (avatar merangkap checkbox ala Gmail — hover memunculkan overlay check); checkbox terpisah
            cukup untuk list view yang sudah punya kolom checkbox + select-all otomatis.
          </P>
          <CodeBlock>{`
// KANBAN — drag & drop (multi-drag bila kartu yang di-drag sedang terpilih)
<WorkflowKanbanView<Candidate>
  renderItem={(c, { selected, dragging }) => <MyCard candidate={c} selected={selected} />}
  columnChunk={10}                          // mode client: limit render per kolom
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
          `}</CodeBlock>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="single-source">
        <AccordionTrigger className="text-sm font-semibold">4. Source data: satu query bersama vs query terpisah per view</AccordionTrigger>
        <AccordionContent className="space-y-3">
          <P>
            <b>Pattern A — satu source (paling sederhana):</b> <code>items</code> provider adalah <b>dataset akumulatif</b> — semua data
            yang sudah ke-fetch, dari query yang sama. Append dari kanban otomatis reflect ke grid/list karena pagination grid/list hanyalah{" "}
            <i>window client-side</i> di atas dataset itu. Jangan lupa clamp <code>page</code> karena <code>pageCount</code> bisa berubah
            saat data bertambah / item pindah state.
          </P>
          <CodeBlock>{`
const PAGE_SIZE = 10;
const [page, setPage] = useState(0);

const pageCount = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
const safePage  = Math.min(page, pageCount - 1);            // clamp!
const paged     = items.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

<WorkflowBoardProvider
  items={items}                            // dataset penuh → kanban & rule
  pagination={{
    page: safePage,
    pageCount,
    onPageChange: (next) => {
      setPage(next);
      // Opsional: bila window melewati data yang sudah loaded,
      // sekalian trigger fetch page berikutnya di sini.
    },
  }}
>
  ...
  <WorkflowGridView items={paged} ... />   {/* window → grid/list */}
  <WorkflowListView items={paged} ... />
</WorkflowBoardProvider>
          `}</CodeBlock>
          <P>
            <b>Pattern B — query terpisah per view (dipakai demo):</b> dipakai bila table/grid butuh paging/sort/filter{" "}
            <b>server-side lintas stage</b> (offset query sendiri) sehingga tidak bisa dilayani dari data akumulatif kanban. Provider
            menerima <b>dua source</b> sekaligus: <code>items</code> untuk grid/list (page yang aktif saja) dan <code>kanbanItems</code> +{" "}
            <code>kanbanLoadMore</code> untuk kanban — handling state cukup di satu tempat, tanpa remount.
          </P>
          <CodeBlock>{`
const [page, setPage] = useState(0);

// Query kanban: infinite per kolom (lihat topik 5) → kanbanItems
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
          `}</CodeBlock>
          <P>
            <b>Selection lintas source:</b> selection disimpan <b>by-id</b> dan diresolve dari union kedua source. Pilih 2 kandidat di
            kanban lalu pindah ke table view: bila keduanya tidak ada di page aktif, tidak ada baris yang tampak tercentang — tapi bulk bar
            tetap muncul dengan hitungan 2 dan tetap bisa memindahkan state-nya; begitu pindah ke page yang memuat kandidat itu, barisnya
            otomatis tampak terpilih. Rule workflow juga tetap konsisten karena <code>states</code>-nya sama. Setelah mutasi pindah state,
            invalidate query kanban (kolom asal & tujuan) <i>dan</i> query table sekaligus supaya kedua source tetap sinkron.
          </P>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="tanstack">
        <AccordionTrigger className="text-sm font-semibold">5. Server mode: tanstack react-query infinite queries</AccordionTrigger>
        <AccordionContent className="space-y-3">
          <P>
            Pattern paling rapi untuk kanban dengan data besar: <b>satu</b> <code>useInfiniteQuery</code> <b>per kolom/state</b>, lalu
            flatten semua pages jadi source kanban. Tombol “Muat lagi” per kolom tinggal diarahkan ke <code>fetchNextPage()</code> kolom itu
            lewat kontrak <code>kanbanLoadMore</code> di provider (atau prop <code>loadMore</code> di view untuk override).
          </P>
          <CodeBlock>{`
const STAGE_IDS = ["applied", "interview", "accepted", "rejected"] as const;

// Jumlah state statis → aman memanggil hook dalam loop (urutan stabil).
const queries = STAGE_IDS.map((stage) =>
  useInfiniteQuery({
    queryKey: ["candidates", stage],
    queryFn: ({ pageParam }) =>
      fetchCandidates({ stage, page: pageParam, size: 10 }), // ← API kamu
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

<WorkflowBoardProvider
  items={kanbanItems}          // Pattern A: source yang sama untuk semua view
  // Pattern B: items = page table sendiri + kanbanItems={kanbanItems}
  kanbanLoadMore={{
    hasMore:    (id) => byStage[id].hasNextPage ?? false,
    isLoading:  (id) => byStage[id].isFetchingNextPage,
    getTotal:   (id) => byStage[id].data?.pages[0]?.total, // badge & "N tersisa"
    onLoadMore: (id) => byStage[id].fetchNextPage(),
  }}
  ...
/>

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
          `}</CodeBlock>
          <P>
            <b>Perhitungan “N tersisa”</b> pada tombol load-more: <code>remaining = getTotal(stateId) − jumlah item loaded kolom itu</code>.
            Bila backend tidak mengembalikan total, cukup jangan isi <code>getTotal</code> — label jadi “Muat lagi” dan keputusan masih
            ada/tidaknya data sepenuhnya dari <code>hasMore</code>.
          </P>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="fetch-append">
        <AccordionTrigger className="text-sm font-semibold">6. Server mode: fetch biasa dengan append manual</AccordionTrigger>
        <AccordionContent className="space-y-3">
          <P>
            Tanpa library query pun sama saja: simpan dataset akumulatif + posisi page per state di React state, lalu append hasil fetch.
            Pattern ini juga yang dipakai demo live di atas (dengan latency simulasi).
          </P>
          <CodeBlock>{`
const [items, setItems] = useState<Candidate[]>([]);
const [meta, setMeta] = useState<Record<string, { page: number; total: number }>>({});
const [loading, setLoading] = useState<Set<string>>(new Set());

const loadStage = async (stage: string) => {
  setLoading((prev) => new Set(prev).add(stage));
  try {
    const nextPage = (meta[stage]?.page ?? -1) + 1;
    const res = await fetch(
      \`/api/candidates?stage=\${stage}&page=\${nextPage}&size=10\`,
    ).then((r) => r.json());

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
          `}</CodeBlock>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="refine">
        <AccordionTrigger className="text-sm font-semibold">7. Server mode: refine.dev (useInfiniteList)</AccordionTrigger>
        <AccordionContent className="space-y-3">
          <P>
            Di aplikasi berbasis refine, kontraknya identik — <code>useInfiniteList</code> per state, mapping 1:1 ke{" "}
            <code>kanbanLoadMore</code>.
          </P>
          <CodeBlock>{`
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
          `}</CodeBlock>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="bulkbar">
        <AccordionTrigger className="text-sm font-semibold">8. Bulk bar & aksi custom</AccordionTrigger>
        <AccordionContent className="space-y-3">
          <P>
            <code>WorkflowBulkBar</code> muncul otomatis saat ada item terpilih. Select tujuannya mengikuti rule workflow: state yang tidak
            bisa menerima satupun item terpilih di-disable, dan bila hanya sebagian yang lolos rule muncul hint <code>(n)</code>. Slot{" "}
            <code>children</code> untuk aksi custom yang membaca selection dari provider.
          </P>
          <CodeBlock>{`
<WorkflowBulkBar
  movePlaceholder="Pindahkan ke tahap..."
  hideMoveAction={!userCanProcess}      // sembunyikan aksi pindah bila tanpa izin
>
  <CompareButton />                     {/* aksi custom */}
</WorkflowBulkBar>

// Aksi custom membaca selection via hook:
const CompareButton = () => {
  const { selectedItems, clearSelection } = useWorkflowBoard<Candidate>();
  return (
    <Button
      variant="outline" size="sm"
      disabled={selectedItems.length < 2 || selectedItems.length > 4}
      onClick={() => openCompare(selectedItems)}
    >
      Bandingkan
    </Button>
  );
};
          `}</CodeBlock>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  </div>
);
