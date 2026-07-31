# Sidebar Template

Layout shell aplikasi lengkap: rail icon + panel menu (dua tingkat), pengelompokan section, menu collapsible, app switcher, theme switcher (light/dark/system), user menu, dan topbar dengan slot custom. Playground ui-kit ini sendiri dirender memakai `SidebarTemplate`.

## Import

```tsx
import {
  SidebarTemplate,
  type SidebarTemplateApp,
  type SidebarTemplateMenuItem,
  type SidebarTemplateUserMenuItem,
} from "@ubud-ui/react-ui-kit";
```

## Setup dasar

```tsx
const menus: SidebarTemplateMenuItem[] = [
  { id: "dashboard", title: "Dashboard", icon: HomeIcon, path: "/" },
  // section → label pengelompokan di panel menu
  { id: "products", title: "Produk", icon: CubeIcon, path: "/products", section: "Master Data" },
  // group → detail page /users/:id tetap menandai menu ini aktif
  { id: "users", title: "Pengguna", icon: UsersIcon, path: "/users", group: "/users", section: "Master Data" },
  // collapsible → punya sub-menu buka-tutup
  {
    id: "settings",
    title: "Pengaturan",
    icon: Cog6ToothIcon,
    type: "collapsible",
    section: "Lainnya",
    children: [
      { id: "profile", title: "Profil", path: "/settings/profile" },
      { id: "billing", title: "Tagihan", path: "/settings/billing" },
    ],
  },
  // canAccess → menu hanya tampil bila role/permission memenuhi (boolean atau lazy fn)
  { id: "admin", title: "Admin", icon: ShieldCheckIcon, path: "/admin", canAccess: () => user.role === "admin" },
  // external → dirender sebagai <a target="_blank">
  { id: "help", title: "Bantuan", icon: QuestionMarkCircleIcon, external: "https://help.example.com" },
];

<SidebarTemplate
  title="Nama App"
  subtitle="Deskripsi singkat"
  logo={<img src="/logo.svg" className="size-10" />}
  menus={menus}
  railMenus={menus.filter((m) => ["dashboard", "products", "users"].includes(m.id))} // subset untuk rail icon
  activePath={location.pathname}
>
  <Outlet /> {/* konten halaman */}
</SidebarTemplate>;
```

## Integrasi router, user menu, app switcher & topbar

```tsx
import { Link, useLocation } from "react-router-dom";

const apps: SidebarTemplateApp[] = [
  { id: "this-app", name: "App Ini", description: "Aplikasi aktif", isCurrent: true },
  { id: "other", name: "App Lain", description: "Sister app", url: "https://other.example.com" },
  // non-current tanpa url → otomatis disembunyikan
];

const userMenuItems: SidebarTemplateUserMenuItem[] = [
  { id: "settings", label: "Pengaturan", icon: Cog6ToothIcon, onClick: () => navigate("/settings") },
  { id: "delete", label: "Hapus Akun", icon: TrashIcon, onClick: confirmDelete, destructive: true },
];

<SidebarTemplate
  title="Nama App"
  menus={menus}
  link={Link}                              // komponen Link router; fallback <a href>
  activePath={useLocation().pathname}
  user={{ name: "Budi", email: "budi@example.com", avatarUrl: "/avatar.jpg" }}
  userMenuItems={userMenuItems}
  onLogout={() => auth.logout()}
  apps={apps}
  topbarStart={<BreadcrumbNav items={crumbs} />}
  topbarCenter={<GlobalSearch ... />}
  topbarEnd={<NotificationButton ... />}
>
  <Outlet />
</SidebarTemplate>;
```

## Props utama

| Prop                                         | Tipe                            | Keterangan                                                             |
| -------------------------------------------- | ------------------------------- | ---------------------------------------------------------------------- |
| `title`, `subtitle`                          | `string`                        | Identitas app di header sidebar                                        |
| `logo`                                       | `ReactNode`                     | Logo custom di header sidebar                                          |
| `menus`                                      | `SidebarTemplateMenuItem[]`     | Menu panel sidebar (mendukung `section`, `collapsible`, `canAccess`)   |
| `railMenus`                                  | `SidebarTemplateMenuItem[]`     | Subset menu untuk rail icon (tooltip dari prop `tooltip`)              |
| `link`                                       | `ElementType`                   | Komponen Link router (menerima `to`); default `<a href>`               |
| `activePath`                                 | `string`                        | Path aktif saat ini untuk penanda menu aktif                           |
| `isMenuItemActive`                           | `(item, activePath) => boolean` | Override logika active-matching                                        |
| `user`                                       | `{ name?, email?, avatarUrl? }` | Data user di footer sidebar                                            |
| `userMenuItems`                              | `SidebarTemplateUserMenuItem[]` | Item tambahan dropdown user (`destructive` = styling merah)            |
| `onLogout`                                   | `() => void`                    | Tampilkan tombol logout di dropdown user                               |
| `apps`                                       | `SidebarTemplateApp[]`          | App switcher; item non-current tanpa `url` disembunyikan               |
| `themeControl`                               | `ThemeModeControl`              | Override kontrol theme; default internal (localStorage + class `dark`) |
| `showThemeSwitcher`                          | `boolean`                       | Tampilkan switcher light/dark/system                                   |
| `themeStorageKey`                            | `string`                        | Key localStorage untuk theme mode internal                             |
| `topbarStart` / `topbarCenter` / `topbarEnd` | `ReactNode`                     | Slot custom di topbar                                                  |
| `showTopbar`                                 | `boolean`                       | Tampilkan/sembunyikan topbar                                           |
| `labels`                                     | object                          | Override teks label internal                                           |
| `contentClassName`                           | `string`                        | Class tambahan area konten                                             |
| `sidebarWidth`                               | `string`                        | Lebar total sidebar (default `21.5rem`)                                |

## SidebarTemplateMenuItem

| Field         | Tipe                            | Keterangan                                                              |
| ------------- | ------------------------------- | ----------------------------------------------------------------------- |
| `id`, `title` | `string`                        | Identitas & label menu                                                  |
| `tooltip`     | `string`                        | Deskripsi singkat di tooltip rail                                       |
| `icon`        | `ComponentType<{ className? }>` | Icon bergaya heroicons/lucide                                           |
| `path`        | `string`                        | Route internal (juga penentu active state)                              |
| `external`    | `string`                        | URL eksternal → `<a target="_blank">`                                   |
| `type`        | `"normal" \| "collapsible"`     | `collapsible` = punya sub-menu buka-tutup                               |
| `section`     | `string`                        | Label pengelompokan di panel sidebar                                    |
| `group`       | `string`                        | Prefix path untuk active-matching (mis. `/users/:id` aktif di `/users`) |
| `children`    | `SidebarTemplateMenuItem[]`     | Sub-menu untuk tipe collapsible                                         |
| `canAccess`   | `boolean \| () => boolean`      | Kontrol visibilitas berbasis role/permission; default tampil            |

## Catatan

- Theme switcher default menyimpan pilihan di localStorage dan men-toggle class `dark` di `<html>` — pastikan setup dark mode Tailwind sudah sesuai (lihat README bagian Dark Mode).
- Komponen topbar siap pakai (`BreadcrumbNav`, `GlobalSearch`, `NotificationButton`, dll.) → lihat [App Shell](./app-shell.md).
- Contoh nyata paling lengkap: playground ini sendiri (`playground/App.tsx`) — section **Sidebar Template** di playground menautkan snippet-nya.
