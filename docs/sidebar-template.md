# Sidebar Template

A complete application layout shell: icon rail + menu panel (two levels), section grouping, collapsible menus, app switcher, theme switcher (light/dark/system), user menu, and a topbar with custom slots. The ui-kit playground itself is rendered with `SidebarTemplate`.

## Import

```tsx
import {
  SidebarTemplate,
  type SidebarTemplateApp,
  type SidebarTemplateMenuItem,
  type SidebarTemplateUserMenuItem,
} from "@ubud-ui/react-ui-kit";
```

## Basic setup

```tsx
const menus: SidebarTemplateMenuItem[] = [
  { id: "dashboard", title: "Dashboard", icon: HomeIcon, path: "/" },
  // section → grouping label in the menu panel
  { id: "products", title: "Products", icon: CubeIcon, path: "/products", section: "Master Data" },
  // group → the detail page /users/:id still marks this menu as active
  { id: "users", title: "Users", icon: UsersIcon, path: "/users", group: "/users", section: "Master Data" },
  // collapsible → has an expandable sub-menu
  {
    id: "settings",
    title: "Settings",
    icon: Cog6ToothIcon,
    type: "collapsible",
    section: "Others",
    children: [
      { id: "profile", title: "Profile", path: "/settings/profile" },
      { id: "billing", title: "Billing", path: "/settings/billing" },
    ],
  },
  // canAccess → the menu only shows when the role/permission allows it (boolean or lazy fn)
  { id: "admin", title: "Admin", icon: ShieldCheckIcon, path: "/admin", canAccess: () => user.role === "admin" },
  // external → rendered as <a target="_blank">
  { id: "help", title: "Help", icon: QuestionMarkCircleIcon, external: "https://help.example.com" },
];

<SidebarTemplate
  title="App Name"
  subtitle="Short description"
  logo={<img src="/logo.svg" className="size-10" />}
  menus={menus}
  railMenus={menus.filter((m) => ["dashboard", "products", "users"].includes(m.id))} // subset for the icon rail
  activePath={location.pathname}
>
  <Outlet /> {/* page content */}
</SidebarTemplate>;
```

## Router integration, user menu, app switcher & topbar

```tsx
import { Link, useLocation } from "react-router-dom";

const apps: SidebarTemplateApp[] = [
  { id: "this-app", name: "This App", description: "Active application", isCurrent: true },
  { id: "other", name: "Other App", description: "Sister app", url: "https://other.example.com" },
  // non-current without a url → hidden automatically
];

const userMenuItems: SidebarTemplateUserMenuItem[] = [
  { id: "settings", label: "Settings", icon: Cog6ToothIcon, onClick: () => navigate("/settings") },
  { id: "delete", label: "Delete Account", icon: TrashIcon, onClick: confirmDelete, destructive: true },
];

<SidebarTemplate
  title="App Name"
  menus={menus}
  link={Link}                              // router Link component; falls back to <a href>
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

## Main props

| Prop                                         | Type                            | Description                                                                |
| -------------------------------------------- | ------------------------------- | -------------------------------------------------------------------------- |
| `title`, `subtitle`                          | `string`                        | App identity in the sidebar header                                         |
| `logo`                                       | `ReactNode`                     | Custom logo in the sidebar header                                          |
| `menus`                                      | `SidebarTemplateMenuItem[]`     | Sidebar panel menus (supports `section`, `collapsible`, `canAccess`)       |
| `railMenus`                                  | `SidebarTemplateMenuItem[]`     | Subset of menus for the icon rail (tooltip from the `tooltip` prop)        |
| `link`                                       | `ElementType`                   | Router Link component (accepts `to`); defaults to `<a href>`               |
| `activePath`                                 | `string`                        | The current active path used to mark the active menu                       |
| `isMenuItemActive`                           | `(item, activePath) => boolean` | Override the active-matching logic                                         |
| `user`                                       | `{ name?, email?, avatarUrl? }` | User data in the sidebar footer                                            |
| `userMenuItems`                              | `SidebarTemplateUserMenuItem[]` | Extra items in the user dropdown (`destructive` = red styling)             |
| `onLogout`                                   | `() => void`                    | Show a logout button in the user dropdown                                  |
| `apps`                                       | `SidebarTemplateApp[]`          | App switcher; non-current items without a `url` are hidden                 |
| `themeControl`                               | `ThemeModeControl`              | Override theme control; defaults to internal (localStorage + `dark` class) |
| `showThemeSwitcher`                          | `boolean`                       | Show the light/dark/system switcher                                        |
| `themeStorageKey`                            | `string`                        | localStorage key for the internal theme mode                               |
| `topbarStart` / `topbarCenter` / `topbarEnd` | `ReactNode`                     | Custom slots in the topbar                                                 |
| `showTopbar`                                 | `boolean`                       | Show/hide the topbar                                                       |
| `labels`                                     | object                          | Override the internal label texts                                          |
| `contentClassName`                           | `string`                        | Extra classes for the content area                                         |
| `sidebarWidth`                               | `string`                        | Total sidebar width (defaults to `21.5rem`)                                |

## SidebarTemplateMenuItem

| Field         | Type                            | Description                                                               |
| ------------- | ------------------------------- | ------------------------------------------------------------------------- |
| `id`, `title` | `string`                        | Menu identity & label                                                     |
| `tooltip`     | `string`                        | Short description in the rail tooltip                                     |
| `icon`        | `ComponentType<{ className? }>` | heroicons/lucide-style icon                                               |
| `path`        | `string`                        | Internal route (also determines the active state)                         |
| `external`    | `string`                        | External URL → `<a target="_blank">`                                      |
| `type`        | `"normal" \| "collapsible"`     | `collapsible` = has an expandable sub-menu                                |
| `section`     | `string`                        | Grouping label in the sidebar panel                                       |
| `group`       | `string`                        | Path prefix for active-matching (e.g. `/users/:id` active under `/users`) |
| `children`    | `SidebarTemplateMenuItem[]`     | Sub-menu for the collapsible type                                         |
| `canAccess`   | `boolean \| () => boolean`      | Role/permission-based visibility control; visible by default              |

## Notes

- By default the theme switcher stores the choice in localStorage and toggles the `dark` class on `<html>` — make sure your Tailwind dark mode setup matches (see the Dark Mode section in the README).
- Ready-made topbar components (`BreadcrumbNav`, `GlobalSearch`, `NotificationButton`, etc.) → see [App Shell](./app-shell.md).
- The most complete real-world example is this playground itself (`playground/App.tsx`) — the **Sidebar Template** section in the playground links to its snippet.
