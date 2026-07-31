import {
  Avatar,
  AvatarFallback,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  WorkflowBoardProvider,
  WorkflowBulkBar,
  WorkflowGridView,
  WorkflowKanbanView,
  WorkflowListView,
  WorkflowSelectAvatar,
  WorkflowStateBadge,
  WorkflowStateSelect,
  WorkflowViewSwitcher,
  useWorkflowBoard,
  type WorkflowKanbanLoadMore,
  type WorkflowListColumn,
  type WorkflowState,
} from "@/components";
import { cn } from "@/libs/utils";
import { ScaleIcon } from "@heroicons/react/24/outline";
import { useMemo, useState } from "react";
import { toast } from "sonner";

/**
 * Demo WorkflowBoard: proses seleksi kandidat ala maganghub — kanban drag &
 * drop dengan rule transisi, grid, list, multi-select, bulk bar, dan
 * pagination yang me-raise event (fetch disimulasikan client-side).
 */

type DemoCandidate = {
  id: string;
  name: string;
  position: string;
  education: string;
  stage: string;
  appliedAt: string;
};

// Rule workflow demo:
// - Dilamar → Wawancara / Ditolak (tidak bisa langsung Diterima)
// - Wawancara → semua state lain
// - Diterima = final (locked, tidak bisa dipindah / di-drag lagi)
// - Ditolak → boleh dikembalikan ke Dilamar / Wawancara
const DEMO_STATES: WorkflowState[] = [
  {
    id: "applied",
    label: "Dilamar",
    accentClassName: "bg-gray-400",
    badgeClassName: "border-gray-200 bg-gray-100 text-gray-700",
    allowedTargets: ["interview", "rejected"],
  },
  {
    id: "interview",
    label: "Wawancara",
    accentClassName: "bg-blue-500",
    badgeClassName: "border-blue-200 bg-blue-50 text-blue-700",
    allowedTargets: ["applied", "accepted", "rejected"],
  },
  {
    id: "accepted",
    label: "Diterima",
    accentClassName: "bg-emerald-500",
    badgeClassName: "border-emerald-200 bg-emerald-50 text-emerald-700",
    locked: true,
  },
  {
    id: "rejected",
    label: "Ditolak",
    accentClassName: "bg-red-500",
    badgeClassName: "border-red-200 bg-red-50 text-red-700",
    allowedTargets: ["applied", "interview"],
    collapsible: true,
    defaultCollapsed: true,
  },
];

const FIRST_NAMES = [
  "Andi",
  "Budi",
  "Citra",
  "Dewi",
  "Eko",
  "Fitri",
  "Gilang",
  "Hana",
  "Indra",
  "Joko",
  "Kirana",
  "Lutfi",
  "Maya",
  "Nanda",
  "Oscar",
  "Putri",
  "Rizky",
  "Sari",
  "Tono",
  "Umar",
];
const POSITIONS = ["Frontend Developer", "Backend Developer", "UI/UX Designer", "Data Analyst"];
const EDUCATIONS = ["S1 Informatika · UI", "S1 Sistem Informasi · ITB", "D4 Teknik Komputer · PENS", "S1 DKV · Binus"];
const SURNAMES = ["Pratama", "Wijaya", "Santoso", "Lestari"];

// "Database" server simulasi: 36 kandidat. Dua "query" diturunkan dari sini —
// kanban (infinite per kolom) dan table/grid (offset per page) — meniru dua
// endpoint berbeda yang membaca database yang sama.
const STAGE_SEED: [stage: string, total: number][] = [
  ["applied", 15],
  ["interview", 10],
  ["accepted", 6],
  ["rejected", 5],
];

const SERVER_DB: DemoCandidate[] = STAGE_SEED.flatMap(([stage, total], stageIndex) =>
  Array.from({ length: total }, (_, i): DemoCandidate => {
    const index = stageIndex * 9 + i; // offset per stage supaya nama bervariasi
    return {
      id: `${stage}-${i + 1}`,
      name: `${FIRST_NAMES[index % FIRST_NAMES.length]} ${SURNAMES[index % SURNAMES.length]}`,
      position: POSITIONS[index % POSITIONS.length],
      education: EDUCATIONS[index % EDUCATIONS.length],
      stage,
      appliedAt: `${(index % 28) + 1} Jul 2026`,
    };
  }),
);

// Jumlah item per kolom kanban yang "sudah ke-fetch" saat initial load;
// sisanya diambil bertahap via event onLoadMore (infinite query per kolom).
const INITIAL_KANBAN_LOADED: Record<string, number> = { applied: 5, interview: 5, accepted: 3, rejected: 3 };

const PAGE_SIZE = 8;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

/** Kartu kandidat — dipakai kanban (compact) dan grid (full). */
const CandidateCard = ({ candidate, selected, compact = false }: { candidate: DemoCandidate; selected: boolean; compact?: boolean }) => {
  const { onItemClick } = useWorkflowBoard<DemoCandidate>();

  return (
    <div
      className={cn(
        // `group` → overlay check WorkflowSelectAvatar ikut muncul saat hover kartu
        "group rounded-xl border bg-background p-3 text-left shadow-sm transition-colors",
        selected && "border-primary-300 ring-1 ring-primary-200",
        onItemClick && "cursor-pointer hover:border-primary-200",
      )}
      onClick={() => onItemClick?.(candidate)}
    >
      <div className="flex items-start gap-2.5">
        {/* Avatar merangkap checkbox (ala Gmail): hover → overlay check, klik → select */}
        <WorkflowSelectAvatar item={candidate}>
          <Avatar className="size-8">
            <AvatarFallback className="bg-primary-50 text-[10px] font-semibold text-primary">{initials(candidate.name)}</AvatarFallback>
          </Avatar>
        </WorkflowSelectAvatar>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium leading-tight">{candidate.name}</p>
          <p className="truncate text-xs text-muted-foreground">{candidate.position}</p>
          {!compact && <p className="mt-0.5 truncate text-xs text-muted-foreground">{candidate.education}</p>}
        </div>
        {!compact && <WorkflowStateBadge item={candidate} />}
      </div>
      {!compact && (
        <div className="mt-3 flex items-center justify-between gap-2" onClick={(event) => event.stopPropagation()}>
          <span className="text-[11px] text-muted-foreground">Melamar {candidate.appliedAt}</span>
          <WorkflowStateSelect item={candidate} className="w-[140px]" />
        </div>
      )}
    </div>
  );
};

/** Isi board — dirender di dalam provider supaya bisa akses view mode. */
const WorkflowDemoBody = () => {
  const { viewMode } = useWorkflowBoard<DemoCandidate>();

  const columns: WorkflowListColumn<DemoCandidate>[] = [
    {
      id: "name",
      header: "Kandidat",
      cell: (candidate) => (
        <div className="flex items-center gap-2.5">
          <Avatar className="size-8">
            <AvatarFallback className="bg-primary-50 text-[10px] font-semibold text-primary">{initials(candidate.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="max-w-[200px] truncate text-sm font-medium">{candidate.name}</p>
            <p className="max-w-[200px] truncate text-xs text-muted-foreground">{candidate.education}</p>
          </div>
        </div>
      ),
    },
    { id: "position", header: "Posisi", cell: (candidate) => <span className="text-sm">{candidate.position}</span> },
    {
      id: "applied",
      header: "Tanggal Melamar",
      cell: (candidate) => <span className="whitespace-nowrap text-xs text-muted-foreground">{candidate.appliedAt}</span>,
    },
  ];

  if (viewMode === "kanban") {
    return (
      <WorkflowKanbanView<DemoCandidate>
        // Mode server aktif otomatis dari kanbanLoadMore di provider —
        // load-more per kolom me-raise event ke app (simulasi infinite query).
        collapseStorageKey="ubud-playground_workflow_collapsed"
        renderItem={(candidate, { selected }) => <CandidateCard candidate={candidate} selected={selected} compact />}
      />
    );
  }

  if (viewMode === "grid") {
    return (
      <WorkflowGridView<DemoCandidate>
        renderItem={(candidate, { selected }) => <CandidateCard key={candidate.id} candidate={candidate} selected={selected} />}
      />
    );
  }

  return <WorkflowListView<DemoCandidate> columns={columns} stateHeader="Tahap" />;
};

export const WorkflowBoardDemo = () => {
  // "Database" backend simulasi — kedua query di bawah membaca dari sini.
  const [serverDb, setServerDb] = useState(SERVER_DB);
  // Progres infinite query kanban: berapa item yang sudah ke-fetch per kolom.
  const [kanbanLoaded, setKanbanLoaded] = useState(INITIAL_KANBAN_LOADED);
  // Kolom yang sedang "fetch" halaman berikutnya (simulasi isFetchingNextPage).
  const [loadingStages, setLoadingStages] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(0);

  const totalsPerStage = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const candidate of serverDb) counts[candidate.stage] = (counts[candidate.stage] ?? 0) + 1;
    return counts;
  }, [serverDb]);

  // "Query kanban": infinite per kolom — dataset akumulatif (per stage hanya
  // sebanyak yang sudah loaded). Di app nyata: flatten pages useInfiniteQuery.
  const kanbanItems = useMemo(
    () =>
      DEMO_STATES.flatMap((state) => serverDb.filter((candidate) => candidate.stage === state.id).slice(0, kanbanLoaded[state.id] ?? 0)),
    [serverDb, kanbanLoaded],
  );

  // "Query table/grid": offset query server-side lintas stage — items provider
  // hanya berisi page yang aktif. Clamp page saat total berubah.
  const pageCount = Math.max(1, Math.ceil(serverDb.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const tableRows = useMemo(() => serverDb.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE), [serverDb, safePage]);

  // Load-more per kolom kanban, cukup sekali definisikan di provider.
  // Di app nyata ganti dengan useInfiniteQuery per state (tanstack/refine).
  const kanbanLoadMore: WorkflowKanbanLoadMore = {
    hasMore: (stateId) => (kanbanLoaded[stateId] ?? 0) < (totalsPerStage[stateId] ?? 0),
    isLoading: (stateId) => loadingStages.has(stateId),
    getTotal: (stateId) => totalsPerStage[stateId],
    onLoadMore: (stateId) => {
      setLoadingStages((prev) => new Set(prev).add(stateId));
      // Simulasi latency backend; app nyata: fetchNextPage() kolom ini.
      setTimeout(() => {
        setKanbanLoaded((prev) => ({ ...prev, [stateId]: (prev[stateId] ?? 0) + 3 }));
        setLoadingStages((prev) => {
          const next = new Set(prev);
          next.delete(stateId);
          return next;
        });
        toast.info(`Event onLoadMore("${stateId}") — app append page berikutnya`);
      }, 800);
    },
  };

  return (
    <WorkflowBoardProvider<DemoCandidate>
      items={tableRows}
      kanbanItems={kanbanItems}
      kanbanLoadMore={kanbanLoadMore}
      states={DEMO_STATES}
      getItemId={(candidate) => candidate.id}
      getItemState={(candidate) => candidate.stage}
      getItemLabel={(candidate) => candidate.name}
      onItemClick={(candidate) => toast.info(`Buka detail ${candidate.name} (demo)`)}
      onMoveItems={(items, target) => {
        // Di app nyata: mutasi backend, lalu invalidate query kanban (kolom
        // asal + tujuan) DAN query table/grid supaya kedua source konsisten.
        const ids = new Set(items.map((item) => item.id));
        setServerDb((prev) => {
          const moved = prev.filter((candidate) => ids.has(candidate.id)).map((candidate) => ({ ...candidate, stage: target.id }));
          const rest = prev.filter((candidate) => !ids.has(candidate.id));
          // Simulasi backend menaruh yang baru diupdate paling atas — supaya
          // hasil pindahan langsung terlihat di kolom tujuan & page 1 table.
          return [...moved, ...rest];
        });
        setKanbanLoaded((prev) => {
          const next = { ...prev };
          // Geser window loaded: kolom tujuan bertambah, kolom asal berkurang.
          next[target.id] = (next[target.id] ?? 0) + items.length;
          items.forEach((item) => {
            next[item.stage] = Math.max((next[item.stage] ?? 0) - 1, 0);
          });
          return next;
        });
        toast.success(
          items.length === 1
            ? `${items[0].name} dipindahkan ke ${target.label}`
            : `${items.length} kandidat dipindahkan ke ${target.label}`,
        );
      }}
      pagination={{
        page: safePage,
        pageCount,
        onPageChange: (next) => {
          // Event pagination — di app nyata ini refetch offset query
          // table/grid (react-query / refine / fetch) ke page berikutnya.
          setPage(next);
          toast.info(`Event onPageChange: halaman ${next + 1} (offset query khusus table/grid)`);
        },
      }}
    >
      <Card className="shadow-none">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base">Seleksi Kandidat (demo)</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Rule: Dilamar → Wawancara/Ditolak · Wawancara → semua · Diterima terkunci · Ditolak → balik ke proses. Source kanban
                (infinite per kolom) terpisah dari source table/grid (offset per page). Coba: pilih kandidat di kanban yang belum tampil di
                page table aktif → pindah view, bulk bar tetap menghitung pilihannya, dan barisnya tampak terpilih begitu page-nya dibuka.
              </p>
            </div>
            <WorkflowViewSwitcher />
          </div>
        </CardHeader>
        <CardContent>
          <WorkflowDemoBody />
        </CardContent>
      </Card>

      {/* Bulk bar floating — aksi custom (Bandingkan) di samping aksi pindah state */}
      <WorkflowBulkBar>
        <BulkCompareButton />
      </WorkflowBulkBar>
    </WorkflowBoardProvider>
  );
};

/** Contoh aksi custom di bulk bar yang membaca selection dari provider. */
const BulkCompareButton = () => {
  const { selectedItems } = useWorkflowBoard<DemoCandidate>();
  const canCompare = selectedItems.length >= 2 && selectedItems.length <= 4;

  return (
    <Button
      variant="outline"
      size="sm"
      className="h-8"
      disabled={!canCompare}
      title={canCompare ? undefined : "Pilih 2–4 kandidat untuk membandingkan"}
      onClick={() => toast.info(`Membandingkan ${selectedItems.map((item) => item.name).join(", ")} (demo)`)}
    >
      <ScaleIcon className="size-4" />
      Bandingkan
    </Button>
  );
};
