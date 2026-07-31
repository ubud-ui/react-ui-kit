import { Alert, AlertDescription, AlertTitle } from "@/components";
import { Section } from "../../shared/section";
import { CodeSnippet, UsageDocs } from "../../shared/usage-docs";

export const SidebarSection = () => (
  <Section
    id="sidebar"
    title="Sidebar Template"
    description="Layout shell lengkap: rail icon + panel menu, app switcher, theme switcher, user menu, dan topbar dengan slot custom."
  >
    <Alert>
      <AlertTitle>Demo live: playground ini sendiri</AlertTitle>
      <AlertDescription>
        Seluruh chrome playground (rail kiri, panel menu dengan section & collapsible, theme switcher di rail bawah, user menu, app
        switcher, dan topbar di atas) dirender oleh <code>SidebarTemplate</code> — silakan eksplor langsung: buka panel menu, hover icon
        rail untuk tooltip, dan coba collapsible &quot;Overlay&quot;.
      </AlertDescription>
    </Alert>
    <UsageDocs>
      <CodeSnippet
        title="Setup dasar — menus dengan section, collapsible, dan canAccess"
        code={`
import { SidebarTemplate, type SidebarTemplateMenuItem } from "@ubud-ui/react-ui-kit";
import { HomeIcon, UsersIcon, WindowIcon } from "@heroicons/react/24/outline";

const menus: SidebarTemplateMenuItem[] = [
  { id: "home", title: "Beranda", icon: HomeIcon, path: "/", tooltip: "Halaman utama" },
  // section → label pengelompokan di panel menu
  { id: "users", title: "Pengguna", icon: UsersIcon, path: "/users", section: "Master Data",
    group: "/users" }, // group → prefix match: /users/:id tetap aktif
  // collapsible → punya sub-menu yang bisa dibuka-tutup
  {
    id: "settings", title: "Pengaturan", icon: WindowIcon, type: "collapsible", section: "Lainnya",
    children: [
      { id: "profile", title: "Profil", path: "/settings/profile" },
      { id: "billing", title: "Tagihan", path: "/settings/billing" },
    ],
  },
  // canAccess → boolean/lazy fn dari role user; false = menu disembunyikan
  { id: "admin", title: "Admin", path: "/admin", canAccess: () => user.role === "admin" },
];

const Layout = ({ children }) => (
  <SidebarTemplate
    title="Nama Aplikasi"
    subtitle="Deskripsi singkat"
    logo={<img src="/logo.svg" className="size-10" />}
    menus={menus}
    railMenus={menus.filter((m) => ["home", "users"].includes(m.id))} // shortcut icon di rail (opsional)
    activePath={location.pathname}
  >
    {children}
  </SidebarTemplate>
);
`}
      />
      <CodeSnippet
        title="Integrasi router, user menu, app switcher & topbar"
        code={`
import { SidebarTemplate } from "@ubud-ui/react-ui-kit";
import { Link, useLocation } from "react-router-dom";
import { Cog6ToothIcon } from "@heroicons/react/24/outline";

<SidebarTemplate
  title="Nama Aplikasi"
  menus={menus}
  link={Link}                          // komponen link router (fallback: <a href>)
  activePath={useLocation().pathname}  // highlight menu aktif
  // User menu di rail bawah (sembunyi bila user kosong)
  user={{ name: "Budi", email: "budi@mail.com", avatarUrl: "/avatar.png" }}
  userMenuItems={[
    { id: "settings", label: "Pengaturan", icon: Cog6ToothIcon, onClick: () => navigate("/settings") },
    { id: "delete", label: "Hapus Akun", destructive: true, onClick: confirmDelete },
  ]}
  onLogout={() => auth.logout()}
  // App switcher: pindah antar sister apps (item non-current butuh url)
  apps={[
    { id: "app-a", name: "App Utama", isCurrent: true },
    { id: "app-b", name: "App Lain", description: "Deskripsi", url: "https://app-b.example.com" },
  ]}
  // Slot topbar: start (breadcrumb/nav), center (search), end (badge/notifikasi)
  topbarStart={<BreadcrumbNav items={crumbs} />}
  topbarCenter={<GlobalSearch groups={groups} onSearch={setKeyword} onSelect={goTo} />}
  topbarEnd={<NotificationButton notifications={items} />}
  // Theme switcher internal (localStorage + class "dark") — atau plug punya app:
  // themeControl={{ theme, resolvedTheme, setTheme }}
  showThemeSwitcher
>
  <Outlet />
</SidebarTemplate>
`}
      />
    </UsageDocs>
  </Section>
);
