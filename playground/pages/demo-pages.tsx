import {
  Badge,
  BreadcrumbNav,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EntitySwitcher,
  GlobalSearch,
  Input,
  NavigationButtons,
  NotificationButton,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  useNavigationHistory,
  type GlobalSearchGroup,
  type NotificationItem,
  type SwitcherEntity,
} from "@/components";
import { ArrowUturnLeftIcon, HomeIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { stripBase, withBase } from "../shared/base-path";

/**
 * Demo app-shell: halaman list produk (filter via query params) + halaman
 * detail, untuk menguji NavigationProvider (back/forward, refresh-safe,
 * query params dipertahankan saat back), BreadcrumbNav, GlobalSearch,
 * EntitySwitcher, dan NotificationButton.
 */

type DemoProduct = {
  id: string;
  name: string;
  category: string;
  price: string;
  stock: number;
  description: string;
};

const PRODUCTS: DemoProduct[] = [
  {
    id: "kopi-gayo",
    name: "Kopi Gayo",
    category: "Minuman",
    price: "Rp85.000",
    stock: 24,
    description: "Biji kopi arabika single origin dari dataran tinggi Gayo, Aceh.",
  },
  {
    id: "kopi-toraja",
    name: "Kopi Toraja",
    category: "Minuman",
    price: "Rp92.000",
    stock: 12,
    description: "Kopi khas Sulawesi dengan aroma earthy dan aftertaste cokelat.",
  },
  {
    id: "teh-melati",
    name: "Teh Melati",
    category: "Minuman",
    price: "Rp35.000",
    stock: 40,
    description: "Teh hijau dengan campuran bunga melati asli.",
  },
  {
    id: "keripik-singkong",
    name: "Keripik Singkong",
    category: "Camilan",
    price: "Rp18.000",
    stock: 65,
    description: "Keripik singkong renyah dengan bumbu balado.",
  },
  {
    id: "kacang-mete",
    name: "Kacang Mete",
    category: "Camilan",
    price: "Rp55.000",
    stock: 8,
    description: "Kacang mete panggang premium dari Wonogiri.",
  },
  {
    id: "gula-aren",
    name: "Gula Aren",
    category: "Bahan Dapur",
    price: "Rp28.000",
    stock: 30,
    description: "Gula aren organik cetak batok, manis alami.",
  },
  {
    id: "madu-hutan",
    name: "Madu Hutan",
    category: "Bahan Dapur",
    price: "Rp120.000",
    stock: 15,
    description: "Madu hutan murni tanpa campuran dari Sumbawa.",
  },
  {
    id: "minyak-kelapa",
    name: "Minyak Kelapa",
    category: "Bahan Dapur",
    price: "Rp45.000",
    stock: 22,
    description: "Minyak kelapa murni (VCO) cold-pressed.",
  },
  {
    id: "batik-tulis",
    name: "Batik Tulis",
    category: "Kerajinan",
    price: "Rp450.000",
    stock: 5,
    description: "Kain batik tulis motif parang, pewarna alami.",
  },
  {
    id: "tas-rotan",
    name: "Tas Rotan",
    category: "Kerajinan",
    price: "Rp150.000",
    stock: 10,
    description: "Tas anyaman rotan asli Lombok, handmade.",
  },
];

const CATEGORIES = ["Minuman", "Camilan", "Bahan Dapur", "Kerajinan"];

const ORGANIZERS: SwitcherEntity[] = [
  { id: "org-1", name: "PT Ubud Sejahtera", description: "Perusahaan" },
  { id: "org-2", name: "Kementerian Ketenagakerjaan", description: "Kementerian / Lembaga" },
];

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 1,
    title: "Stok Kacang Mete menipis",
    description: "Sisa 8 pcs — segera lakukan restock sebelum kehabisan.",
    time: "5 menit lalu",
    read: false,
  },
  {
    id: 2,
    title: "Pesanan baru #INV-2093",
    description: "3 item Kopi Gayo menunggu konfirmasi pengiriman.",
    time: "1 jam lalu",
    read: false,
  },
  {
    id: 3,
    title: "Pembayaran diterima",
    description: "Pembayaran #INV-2088 sebesar Rp275.000 sudah masuk.",
    time: "3 jam lalu",
    read: false,
  },
  { id: 4, title: "Produk disetujui", description: "Batik Tulis lolos kurasi dan sudah tayang di katalog.", time: "Kemarin", read: true },
  {
    id: 5,
    title: "Selamat datang!",
    description: "Lengkapi profil toko untuk meningkatkan kepercayaan pembeli.",
    time: "2 hari lalu",
    read: true,
  },
];

/** Top bar demo: meniru app-template maganghub memakai komponen ui-kit. */
const DemoTopBar = ({ breadcrumb }: { breadcrumb: ReactNode }) => {
  const { push } = useNavigationHistory();
  const [keyword, setKeyword] = useState("");
  const [activeOrgId, setActiveOrgId] = useState("org-1");
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  // Di layar < md search disembunyikan dari bar dan dibuka via icon toggle.
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const searchGroups = useMemo<GlobalSearchGroup[]>(() => {
    if (!keyword) return [];
    const match = PRODUCTS.filter((product) => product.name.toLowerCase().includes(keyword.toLowerCase()));
    return [
      {
        label: "Produk",
        items: match.slice(0, 5).map((product) => ({
          id: product.id,
          title: product.name,
          description: product.category,
          // Contoh item dengan gambar thumbnail (dummy dari picsum)
          imageUrl: `https://picsum.photos/seed/${product.id}/80/80`,
          trailing: (
            <Badge variant={product.stock > 10 ? "success" : "warning"}>{product.stock > 10 ? "Tersedia" : `Sisa ${product.stock}`}</Badge>
          ),
        })),
      },
    ];
  }, [keyword]);

  const search = (
    <GlobalSearch
      groups={searchGroups}
      placeholder="Cari produk..."
      onSearch={setKeyword}
      onSelect={(item) => {
        setMobileSearchOpen(false);
        push(withBase(`/demo/products/${item.id}`));
      }}
    />
  );

  return (
    <div className="sticky top-0 z-40 -mx-4 border-b bg-background sm:-mx-6">
      <div className="flex items-center gap-2 px-3 py-2 sm:px-4">
        {/* Kolom kiri & kanan sama-sama flex-1 (basis 0) supaya lebarnya
            selalu identik — search di tengah tidak bergeser walau nama
            entity di switcher panjang/pendek. */}
        <div className="flex min-w-0 flex-1 items-center">
          <NavigationButtons />
          <div className="mx-3 hidden h-4 w-px shrink-0 bg-border sm:block" />
          <div className="hidden min-w-0 sm:block">{breadcrumb}</div>
        </div>

        <div className="hidden w-full max-w-md md:block">{search}</div>

        <div className="flex flex-1 items-center justify-end gap-2">
          {/* Toggle search khusus mobile — bar full-width muncul di bawah */}
          <Button
            variant="outline"
            size="icon"
            aria-label="Cari"
            className="h-9 w-9 shrink-0 md:hidden"
            onClick={() => setMobileSearchOpen((prev) => !prev)}
          >
            <MagnifyingGlassIcon className="size-5" />
          </Button>
          <EntitySwitcher
            entities={ORGANIZERS}
            activeId={activeOrgId}
            onSwitch={(entity) => {
              setActiveOrgId(entity.id);
              toast.info(`Beralih ke ${entity.name}`);
            }}
          />
          <NotificationButton
            notifications={notifications}
            onItemClick={(item) => {
              setNotifications((prev) => prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)));
            }}
            onMarkAllRead={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
            onViewAll={() => toast.info("Di app nyata: navigasi ke halaman semua notifikasi")}
          />
        </div>
      </div>

      {mobileSearchOpen && <div className="border-t px-3 py-2 md:hidden">{search}</div>}
    </div>
  );
};

const homeCrumb = {
  label: (
    <>
      <HomeIcon className="size-3.5" /> Playground
    </>
  ),
  href: withBase("/"),
};

const ProductListPage = () => {
  const { currentPath, push, replace } = useNavigationHistory();

  // Filter dibaca langsung dari query params — source of truth ada di URL,
  // sehingga refresh & back mengembalikan state filter yang sama.
  const params = useMemo(() => new URLSearchParams(currentPath.split("?")[1] ?? ""), [currentPath]);
  const q = params.get("q") ?? "";
  const category = params.get("category") ?? "";

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    replace(withBase(`/demo/products${qs ? `?${qs}` : ""}`));
  };

  const filtered = PRODUCTS.filter(
    (product) => product.name.toLowerCase().includes(q.toLowerCase()) && (!category || product.category === category),
  );

  return (
    <div className="flex flex-col gap-4">
      <DemoTopBar breadcrumb={<BreadcrumbNav items={[homeCrumb, { label: "Produk" }]} />} />

      <div>
        <h1 className="text-xl font-bold">Daftar Produk</h1>
        <p className="text-sm text-muted-foreground">
          Ubah filter di bawah (tersimpan sebagai query params), buka detail produk, lalu tekan back — filter tetap sama. Coba juga refresh
          halaman ini lalu tekan back/forward.
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          placeholder="Cari nama produk..."
          value={q}
          onChange={(event) => setParam("q", event.target.value)}
          className="h-9 sm:max-w-xs"
        />
        <Select value={category || "all"} onValueChange={(value) => setParam("category", value === "all" ? "" : value)}>
          <SelectTrigger className="sm:w-48">
            <SelectValue placeholder="Semua kategori" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua kategori</SelectItem>
            {CATEGORIES.map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((product) => (
          <Card key={product.id} className="shadow-none transition-colors hover:border-primary-200">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-base">{product.name}</CardTitle>
                <Badge variant="gray">{product.category}</Badge>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <p className="line-clamp-2 text-sm text-muted-foreground">{product.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">{product.price}</span>
                <Button size="sm" variant="outline" onClick={() => push(withBase(`/demo/products/${product.id}`))}>
                  Lihat Detail
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <p className="col-span-full py-10 text-center text-sm text-muted-foreground">Tidak ada produk yang cocok dengan filter.</p>
        )}
      </div>
    </div>
  );
};

const ProductDetailPage = ({ productId }: { productId: string }) => {
  const { previousPath, push } = useNavigationHistory();
  const product = PRODUCTS.find((item) => item.id === productId);

  // Link "Produk" di breadcrumb kembali ke list LENGKAP dengan query params
  // filter terakhir — diambil dari riwayat navigasi provider. previousPath
  // berisi pathname browser mentah, jadi base dibuang dulu saat dicocokkan.
  const prevAppPath = previousPath ? stripBase(previousPath) : null;
  const listHref =
    prevAppPath?.startsWith("/demo/products?") || prevAppPath === "/demo/products" ? previousPath! : withBase("/demo/products");

  if (!product) {
    return (
      <div className="flex flex-col items-center gap-3 py-16">
        <p className="text-sm text-muted-foreground">Produk tidak ditemukan.</p>
        <Button variant="outline" onClick={() => push(withBase("/demo/products"))}>
          Kembali ke daftar
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <DemoTopBar breadcrumb={<BreadcrumbNav items={[homeCrumb, { label: "Produk", href: listHref }, { label: product.name }]} />} />

      <Card className="max-w-2xl shadow-none">
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-xl">{product.name}</CardTitle>
            <Badge variant="gray">{product.category}</Badge>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">{product.description}</p>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg border p-3">
              <div className="text-xs text-muted-foreground">Harga</div>
              <div className="font-semibold">{product.price}</div>
            </div>
            <div className="rounded-lg border p-3">
              <div className="text-xs text-muted-foreground">Stok</div>
              <div className="font-semibold">{product.stock} pcs</div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => push(listHref)}>
              Kembali ke Daftar
            </Button>
            <Button onClick={() => toast.success(`${product.name} ditambahkan ke keranjang (demo)`)}>Tambah ke Keranjang</Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Tips demo: tombol &quot;Kembali ke Daftar&quot; dan breadcrumb &quot;Produk&quot; memakai <code>previousPath</code> dari
            NavigationProvider — filter query params halaman list ikut terbawa. Refresh halaman ini lalu tekan tombol back di top bar:
            riwayat tetap tersimpan.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

/** Floating button balik ke showcase — muncul di semua halaman demo. */
const BackToShowcaseButton = () => {
  const { push } = useNavigationHistory();

  return (
    <Button className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full shadow-lg" onClick={() => push(withBase("/"))}>
      <ArrowUturnLeftIcon className="size-4 mr-1.5" />
      Kembali ke Showcase
    </Button>
  );
};

/** Router mini berbasis NavigationProvider — cukup untuk kebutuhan playground. */
export const DemoRoutes = ({ children }: { children: ReactNode }) => {
  const { currentPath } = useNavigationHistory();
  // currentPath dari provider = pathname browser mentah (termasuk base
  // deployment, mis. "/react-ui-kit/..." di GitHub Pages) — strip dulu.
  const pathname = stripBase(currentPath.split("?")[0]);

  if (pathname.startsWith("/demo/products/")) {
    return (
      <>
        <ProductDetailPage productId={pathname.split("/").pop() ?? ""} />
        <BackToShowcaseButton />
      </>
    );
  }
  if (pathname === "/demo/products") {
    return (
      <>
        <ProductListPage />
        <BackToShowcaseButton />
      </>
    );
  }
  return <>{children}</>;
};
