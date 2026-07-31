# App Shell (Top Bar & Navigasi)

Komponen standar top bar aplikasi: `NavigationProvider` + `useNavigationHistory` (riwayat navigasi), `NavigationButtons` (back/forward), `BreadcrumbNav`, `GlobalSearch`, `EntitySwitcher`, dan `NotificationButton`.

## NavigationProvider — pasang sekali di root

Merekam riwayat navigasi (persist di **sessionStorage** — tahan refresh), menjadi sumber data untuk `NavigationButtons` dan `previousPath`:

```tsx
import { NavigationProvider, useNavigationHistory } from "@ubud-ui/react-ui-kit";

const App = () => (
  <NavigationProvider>
    <MyRoutes />
  </NavigationProvider>
);

// Di komponen mana pun di dalam provider:
const { currentPath, previousPath, push, replace } = useNavigationHistory();
push("/products/123");           // navigasi + tercatat di riwayat
replace("/products?q=kopi");     // ganti URL tanpa menambah riwayat (cocok untuk filter)
```

### Pattern: filter di query params + back yang mempertahankan filter

- Simpan state filter di URL via `replace` → refresh & back mengembalikan filter yang sama.
- Di halaman detail, link "kembali ke list" pakai `previousPath` agar query params filter terakhir ikut terbawa.

```tsx
const listHref = previousPath?.startsWith("/products?") ? previousPath : "/products";
```

## NavigationButtons & BreadcrumbNav

```tsx
import { BreadcrumbNav, NavigationButtons } from "@ubud-ui/react-ui-kit";

// Tombol back/forward ala browser — otomatis baca riwayat NavigationProvider
<NavigationButtons />

<BreadcrumbNav items={[{ label: "Beranda", href: "/" }, { label: "Produk", href: "/products" }, { label: "Detail" }]} />
```

Item breadcrumb: `label` (string/ReactNode) + `href` opsional (item terakhir tanpa `href` = halaman aktif).

## GlobalSearch

`onSearch` dipanggil saat mengetik → suplai hasil via `groups`:

```tsx
import { GlobalSearch, type GlobalSearchGroup } from "@ubud-ui/react-ui-kit";

const groups: GlobalSearchGroup[] = [
  {
    label: "Produk",
    items: results.map((p) => ({
      id: p.id,
      title: p.name,
      description: p.category,
      imageUrl: p.thumbnailUrl,                        // opsional: thumbnail
      trailing: <Badge variant="success">Tersedia</Badge>, // opsional: elemen kanan
    })),
  },
];

<GlobalSearch groups={groups} placeholder="Cari produk..." onSearch={setKeyword} onSelect={(item) => push(`/products/${item.id}`)} />
```

## EntitySwitcher & NotificationButton

```tsx
import { EntitySwitcher, NotificationButton, type NotificationItem, type SwitcherEntity } from "@ubud-ui/react-ui-kit";

const entities: SwitcherEntity[] = [
  { id: "org-1", name: "PT Ubud Sejahtera", description: "Perusahaan" },
];

// >1 entity → dropdown switcher; 1 entity → badge saja (onClick opsional); entities=[] + loading → skeleton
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
```

## Contoh susunan top bar lengkap

Kolom kiri & kanan sama-sama `flex-1` supaya search selalu di tengah:

```tsx
<div className="flex items-center gap-2 border-b bg-background px-4 py-2">
  <div className="flex min-w-0 flex-1 items-center">
    <NavigationButtons />
    <div className="mx-3 h-4 w-px bg-border" />
    <BreadcrumbNav items={crumbs} />
  </div>
  <div className="w-full max-w-md">
    <GlobalSearch ... />
  </div>
  <div className="flex flex-1 items-center justify-end gap-2">
    <EntitySwitcher ... />
    <NotificationButton ... />
  </div>
</div>
```

Demo lengkap list + detail (filter query params, back/forward, refresh-safe): playground → section **App Shell** → "Buka Demo List + Detail".
