import {
  Badge,
  NavigationProvider,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SidebarTemplate,
  ThemeProvider,
  Toaster,
  COLOR_THEMES,
  type ColorTheme,
  type SidebarTemplateApp,
  type SidebarTemplateMenuItem,
  GlobalSearch,
} from "@/components";
import {
  ArrowUpTrayIcon,
  Bars3BottomLeftIcon,
  BellAlertIcon,
  CalendarDaysIcon,
  ChartBarIcon,
  CircleStackIcon,
  ClipboardDocumentListIcon,
  Cog6ToothIcon,
  CursorArrowRaysIcon,
  GlobeAltIcon,
  ListBulletIcon,
  MapIcon,
  PencilSquareIcon,
  PhotoIcon,
  RectangleGroupIcon,
  RectangleStackIcon,
  Square2StackIcon,
  Squares2X2Icon,
  SwatchIcon,
  TableCellsIcon,
  TagIcon,
  UserCircleIcon,
  ViewColumnsIcon,
  WindowIcon,
} from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";
import { DemoRoutes } from "./pages/demo-pages";
import { Showcase } from "./pages/showcase";

// Simulasi role-based access: ubah ke false untuk melihat menu tersembunyi —
// di aplikasi nyata nilai ini datang dari permission/role user login.
const CAN_ACCESS_STORAGE = true;

const menus: SidebarTemplateMenuItem[] = [
  {
    id: "overview",
    title: "Semua Komponen",
    tooltip: "Lihat seluruh komponen dalam satu halaman",
    icon: Squares2X2Icon,
    path: "#top",
  },
  // Umum
  {
    id: "buttons",
    title: "Button",
    tooltip: "Varian & ukuran tombol",
    icon: CursorArrowRaysIcon,
    path: "#buttons",
    section: "Umum",
  },
  { id: "badges", title: "Badge & Alert", icon: BellAlertIcon, path: "#badges", section: "Umum" },
  { id: "avatars", title: "Avatar & Tooltip", icon: UserCircleIcon, path: "#avatars", section: "Umum" },
  // Form & Input
  {
    id: "inputs",
    title: "Input & Textarea",
    tooltip: "Input, OTP, CurrencyInput",
    icon: PencilSquareIcon,
    path: "#inputs",
    section: "Form & Input",
  },
  { id: "selections", title: "Select & Kontrol", icon: ListBulletIcon, path: "#selections", section: "Form & Input" },
  { id: "dates", title: "Date Picker", icon: CalendarDaysIcon, path: "#dates", section: "Form & Input" },
  { id: "combobox", title: "Combobox", icon: SwatchIcon, path: "#combobox", section: "Form & Input" },
  {
    id: "multi-combobox",
    title: "Multi Combobox",
    tooltip: "Multi-select chips, create from keyword, free-input",
    icon: TagIcon,
    path: "#multi-combobox",
    section: "Form & Input",
  },
  {
    id: "form",
    title: "Form Standar",
    tooltip: "FormSection, FormField, validasi zod, form di Sheet",
    icon: ClipboardDocumentListIcon,
    path: "#form",
    section: "Form & Input",
  },
  {
    id: "geotagging",
    title: "Geotagging Wizard",
    tooltip: "Prev/next step + react-hook-form + fallback OSM/manual",
    icon: MapIcon,
    path: "#geotagging",
    section: "Form & Input",
  },
  // Tampilan Data
  {
    id: "tables",
    title: "Table & Pagination",
    icon: TableCellsIcon,
    path: "#tables",
    section: "Tampilan Data",
  },
  { id: "accordions", title: "Accordion & Tabs", icon: RectangleGroupIcon, path: "#accordions", section: "Tampilan Data" },
  { id: "feedback", title: "Progress & Skeleton", icon: ChartBarIcon, path: "#feedback", section: "Tampilan Data" },
  { id: "carousels", title: "Carousel", icon: PhotoIcon, path: "#carousels", section: "Tampilan Data" },
  {
    id: "workflow",
    title: "Workflow Board",
    tooltip: "Kanban seleksi, grid, list, bulk bar",
    icon: ViewColumnsIcon,
    path: "#workflow",
    section: "Tampilan Data",
  },
  // Overlay: contoh menu collapsible dengan children
  {
    id: "overlay",
    title: "Overlay",
    tooltip: "Dialog, Sheet, Dropdown, Toast",
    icon: WindowIcon,
    type: "collapsible",
    section: "Overlay & Lainnya",
    children: [
      { id: "dialogs", title: "Dialog & AlertDialog", icon: Square2StackIcon, path: "#dialogs" },
      { id: "sheets", title: "Sheet & Drawer", icon: RectangleStackIcon, path: "#sheets" },
      { id: "dropdowns", title: "Dropdown & Popover", icon: WindowIcon, path: "#dropdowns" },
      { id: "toasts", title: "Toast (Sonner)", icon: BellAlertIcon, path: "#toasts" },
    ],
  },
  // Contoh canAccess: menu hanya tampil bila role user memenuhi syarat
  {
    id: "storage",
    title: "Storage",
    tooltip: "Upload widget (butuh akses storage)",
    icon: CircleStackIcon,
    path: "#storage",
    section: "Overlay & Lainnya",
    canAccess: CAN_ACCESS_STORAGE,
  },
  {
    id: "chunk-storage",
    title: "Chunk Storage",
    tooltip: "Upload file besar per chunk dengan progress bar",
    icon: CircleStackIcon,
    path: "#chunk-storage",
    section: "Overlay & Lainnya",
  },
  {
    id: "appshell",
    title: "App Shell",
    tooltip: "Breadcrumb, navigasi, search, switcher, notifikasi",
    icon: GlobeAltIcon,
    path: "#appshell",
    section: "Overlay & Lainnya",
  },
  {
    id: "sidebar",
    title: "Sidebar Template",
    tooltip: "Layout shell: rail, panel menu, topbar",
    icon: Bars3BottomLeftIcon,
    path: "#sidebar",
    section: "Overlay & Lainnya",
  },
];

// Contoh app switcher: daftar sister apps dipasok via props
const apps: SidebarTemplateApp[] = [
  {
    id: "playground",
    name: "UI Kit Playground",
    description: "Showcase komponen",
    isCurrent: true,
  },
  {
    id: "docs",
    name: "Dokumentasi",
    description: "Panduan penggunaan ui-kit",
    url: "https://github.com/ubud-ui/react-ui-kit",
  },
];

// Track hash URL sebagai activePath supaya menu ikut ter-highlight
const useActiveHash = () => {
  const [hash, setHash] = useState(() => window.location.hash || "#top");

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash || "#top");
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  return hash;
};

// Label switcher kode theme warna (blok [data-theme] di theme-palette.css)
const COLOR_THEME_LABELS: Record<ColorTheme, string> = {
  default: "Default",
  midnight: "Midnight",
  greenly: "Greenly",
};

export default function App() {
  const activeHash = useActiveHash();
  // Theme ditentukan dari variabel di sini — consumer app nyata cukup set
  // nilai statis, mis. <ThemeProvider colorTheme="midnight">.
  const [colorTheme, setColorTheme] = useState<ColorTheme>("default");

  return (
    <ThemeProvider colorTheme={colorTheme}>
      {/* NavigationProvider merekam riwayat navigasi (persist sessionStorage) —
          dipakai NavigationButtons, BreadcrumbNav, dan demo /demo/products. */}
      <NavigationProvider>
        <SidebarTemplate
          title="Ubud UI"
          subtitle="React UI Kit Playground"
          logo={<span className="flex size-10 items-center justify-center rounded-xl bg-primary-500 text-white text-lg font-bold">U</span>}
          menus={menus}
          railMenus={menus.filter((item) => ["overview", "buttons", "inputs", "tables", "overlay"].includes(item.id))}
          activePath={activeHash}
          user={{ name: "Developer Ubud", email: "dev@ubud-ui.dev" }}
          userMenuItems={[{ id: "settings", label: "Pengaturan", icon: Cog6ToothIcon, onClick: () => alert("Buka pengaturan") }]}
          onLogout={() => alert("Logout diklik — di app nyata panggil auth logout")}
          apps={apps}
          topbarStart={<span className="text-sm font-medium text-gray-500 truncate">Playground / Semua Komponen</span>}
          topbarCenter={<GlobalSearch groups={[]} onSearch={() => console.log("search")} />}
          topbarEnd={
            <>
              <Select value={colorTheme} onValueChange={(value) => setColorTheme(value as ColorTheme)}>
                <SelectTrigger className="h-8 w-32 gap-1 text-sm">
                  <SwatchIcon className="size-4 shrink-0 text-gray-500" />
                  <SelectValue placeholder="Theme" />
                </SelectTrigger>
                <SelectContent>
                  {COLOR_THEMES.map((theme) => (
                    <SelectItem key={theme} value={theme}>
                      {COLOR_THEME_LABELS[theme]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Badge variant="outline" className="hidden sm:inline-flex">
                <ArrowUpTrayIcon className="size-3.5 mr-1" />
                v1.0.0
              </Badge>
            </>
          }
        >
          <DemoRoutes>
            <Showcase />
          </DemoRoutes>
        </SidebarTemplate>
        <Toaster position="top-right" />
      </NavigationProvider>
    </ThemeProvider>
  );
}
