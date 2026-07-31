import {
  Alert,
  AlertDescription,
  AlertTitle,
  BreadcrumbNav,
  Button,
  EntitySwitcher,
  GlobalSearch,
  Label,
  NavigationButtons,
  NotificationButton,
  useNavigationHistory,
  type GlobalSearchGroup,
  type NotificationItem,
  type SwitcherEntity,
} from "@/components";
import { useState } from "react";
import { toast } from "sonner";
import { Section } from "../../shared/section";
import { CodeSnippet, UsageDocs } from "../../shared/usage-docs";
import { withBase } from "../../shared/base-path";

// Data dummy demo app shell (versi mini — demo lengkap ada di /demo/products)
const APPSHELL_ENTITIES: SwitcherEntity[] = [
  { id: "org-1", name: "PT Ubud Sejahtera", description: "Perusahaan" },
  { id: "org-2", name: "Kementerian Ketenagakerjaan", description: "Kementerian / Lembaga" },
];

const APPSHELL_NOTIFICATIONS: NotificationItem[] = [
  { id: 1, title: "Pesanan baru #INV-2093", description: "3 item menunggu konfirmasi pengiriman.", time: "5 menit lalu", read: false },
  { id: 2, title: "Pembayaran diterima", description: "Pembayaran #INV-2088 sudah masuk.", time: "1 jam lalu", read: false },
  { id: 3, title: "Produk disetujui", description: "Batik Tulis lolos kurasi dan sudah tayang.", time: "Kemarin", read: true },
];

const APPSHELL_SEARCH_DATA = ["Kopi Gayo", "Kopi Toraja", "Teh Melati", "Keripik Singkong", "Kacang Mete", "Gula Aren"];

export const AppShellSection = () => {
  const { push } = useNavigationHistory();
  const [keyword, setKeyword] = useState("");
  const [activeEntityId, setActiveEntityId] = useState("org-1");
  const [notifications, setNotifications] = useState(APPSHELL_NOTIFICATIONS);

  const searchGroups: GlobalSearchGroup[] = keyword
    ? [
        {
          label: "Produk",
          items: APPSHELL_SEARCH_DATA.filter((name) => name.toLowerCase().includes(keyword.toLowerCase())).map((name) => ({
            id: name,
            title: name,
            description: "Produk dummy",
            // Contoh item dengan gambar thumbnail (dummy dari picsum)
            imageUrl: `https://picsum.photos/seed/${encodeURIComponent(name)}/80/80`,
          })),
        },
      ]
    : [];

  return (
    <Section
      id="appshell"
      title="App Shell (Top Bar)"
      description="NavigationButtons, BreadcrumbNav, GlobalSearch, EntitySwitcher, NotificationButton — komponen standar top bar aplikasi."
    >
      <div>
        <Label className="text-xs text-muted-foreground">Contoh susunan top bar lengkap</Label>
        <div className="mt-1.5 flex items-center gap-2 rounded-lg border bg-background px-3 py-2">
          {/* Kiri & kanan flex-1 agar lebarnya identik → search selalu di tengah */}
          <div className="flex min-w-0 flex-1 items-center">
            <NavigationButtons />
            <div className="mx-3 hidden h-4 w-px shrink-0 bg-border sm:block" />
            <div className="hidden min-w-0 sm:block">
              <BreadcrumbNav items={[{ label: "Beranda", href: "/" }, { label: "Produk", href: "/demo/products" }, { label: "Detail" }]} />
            </div>
          </div>
          <div className="hidden w-full max-w-md md:block">
            <GlobalSearch
              groups={searchGroups}
              placeholder="Cari produk..."
              onSearch={setKeyword}
              onSelect={(item) => toast.info(`Dipilih: ${item.title}`)}
            />
          </div>
          <div className="flex flex-1 items-center justify-end gap-2">
            <EntitySwitcher
              entities={APPSHELL_ENTITIES}
              activeId={activeEntityId}
              onSwitch={(entity) => {
                setActiveEntityId(entity.id);
                toast.info(`Beralih ke ${entity.name}`);
              }}
            />
            <NotificationButton
              notifications={notifications}
              onItemClick={(item) => setNotifications((prev) => prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)))}
              onMarkAllRead={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
              onViewAll={() => toast.info("Navigasi ke halaman semua notifikasi")}
            />
          </div>
        </div>
      </div>

      <div>
        <Label className="text-xs text-muted-foreground">EntitySwitcher — single entity (badge saja, tanpa dropdown)</Label>
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <EntitySwitcher entities={[APPSHELL_ENTITIES[0]]} />
          <EntitySwitcher entities={[APPSHELL_ENTITIES[0]]} onClick={(entity) => toast.info(`Buka profil ${entity.name}`)} />
          <EntitySwitcher entities={[]} loading />
        </div>
      </div>

      <Alert>
        <AlertTitle>Demo lengkap: halaman list + detail</AlertTitle>
        <AlertDescription>
          NavigationProvider merekam riwayat navigasi (persist di sessionStorage, tahan refresh). Buka demo untuk mencoba: filter list via
          query params → buka detail → back (filter tetap), refresh di detail lalu back, dan tombol back/forward ala browser.
        </AlertDescription>
        <Button size="sm" className="mt-3" onClick={() => push(withBase("/demo/products"))}>
          Buka Demo List + Detail
        </Button>
      </Alert>

      <UsageDocs>
        <CodeSnippet
          title="NavigationProvider — pasang sekali di root aplikasi"
          code={`
import { NavigationProvider, useNavigationHistory } from "@ubud-ui/react-ui-kit";

const App = () => (
  {/* Merekam riwayat navigasi (persist di sessionStorage — tahan refresh),
     jadi sumber data untuk NavigationButtons & previousPath. */}
  <NavigationProvider>
    <MyRoutes />
  </NavigationProvider>
);

// Di komponen mana pun di dalam provider:
const { currentPath, previousPath, push, replace } = useNavigationHistory();
push("/demo/products");            // navigasi + tercatat di riwayat
replace("/demo/products?q=kopi");  // ganti URL tanpa menambah riwayat (cocok untuk filter)
`}
        />
        <CodeSnippet
          title="Susunan top bar: NavigationButtons, BreadcrumbNav, GlobalSearch"
          code={`
import { BreadcrumbNav, GlobalSearch, NavigationButtons, type GlobalSearchGroup } from "@ubud-ui/react-ui-kit";

{/* Tombol back/forward ala browser — otomatis baca riwayat NavigationProvider */}
<NavigationButtons />

<BreadcrumbNav items={[{ label: "Beranda", href: "/" }, { label: "Produk", href: "/products" }, { label: "Detail" }]} />

{/* GlobalSearch: onSearch dipanggil saat mengetik → suplai hasil via groups */}
const groups: GlobalSearchGroup[] = [
  {
    label: "Produk",
    items: results.map((p) => ({
      id: p.id,
      title: p.name,
      description: p.category,
      imageUrl: p.thumbnailUrl, // opsional
      trailing: <Badge variant="success">Tersedia</Badge>, // opsional
    })),
  },
];

<GlobalSearch groups={groups} placeholder="Cari produk..." onSearch={setKeyword} onSelect={(item) => push(item.id)} />
`}
        />
        <CodeSnippet
          title="EntitySwitcher & NotificationButton"
          code={`
import {
  EntitySwitcher, NotificationButton, type NotificationItem, type SwitcherEntity,
} from "@ubud-ui/react-ui-kit";

const entities: SwitcherEntity[] = [
  { id: "org-1", name: "PT Ubud Sejahtera", description: "Perusahaan" },
];

{/* >1 entity → dropdown switcher; 1 entity → badge saja (onClick opsional) */}
<EntitySwitcher entities={entities} activeId={activeId} onSwitch={(entity) => setActiveId(entity.id)} />

const notifications: NotificationItem[] = [
  { id: 1, title: "Pesanan baru", description: "Menunggu konfirmasi.", time: "5 menit lalu", read: false },
];

<NotificationButton
  notifications={notifications}
  onItemClick={(item) => markAsRead(item.id)}
  onMarkAllRead={() => markAllRead()}
  onViewAll={() => push("/notifications")}
/>
`}
        />
      </UsageDocs>
    </Section>
  );
};
