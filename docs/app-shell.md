# App Shell (Top Bar & Navigation)

Standard application top bar components: `NavigationProvider` + `useNavigationHistory` (navigation history), `NavigationButtons` (back/forward), `BreadcrumbNav`, `GlobalSearch`, `EntitySwitcher`, and `NotificationButton`.

## NavigationProvider — mount once at the root

Records navigation history (persisted in **sessionStorage** — survives refreshes) and acts as the data source for `NavigationButtons` and `previousPath`:

```tsx
import { NavigationProvider, useNavigationHistory } from "@ubud-ui/react-ui-kit";

const App = () => (
  <NavigationProvider>
    <MyRoutes />
  </NavigationProvider>
);

// In any component inside the provider:
const { currentPath, previousPath, push, replace } = useNavigationHistory();
push("/products/123"); // navigate + record in history
replace("/products?q=coffee"); // change the URL without adding history (ideal for filters)
```

### Pattern: filters in query params + back that preserves the filters

- Keep filter state in the URL via `replace` → refresh & back restore the same filters.
- On a detail page, make the "back to list" link use `previousPath` so the last filter query params come along.

```tsx
const listHref = previousPath?.startsWith("/products?") ? previousPath : "/products";
```

## NavigationButtons & BreadcrumbNav

```tsx
import { BreadcrumbNav, NavigationButtons } from "@ubud-ui/react-ui-kit";

// Browser-style back/forward buttons — automatically read the NavigationProvider history
<NavigationButtons />

<BreadcrumbNav items={[{ label: "Home", href: "/" }, { label: "Products", href: "/products" }, { label: "Detail" }]} />
```

Breadcrumb item: `label` (string/ReactNode) + optional `href` (the last item without an `href` = the current page).

## GlobalSearch

`onSearch` fires as the user types → supply the results via `groups`:

```tsx
import { GlobalSearch, type GlobalSearchGroup } from "@ubud-ui/react-ui-kit";

const groups: GlobalSearchGroup[] = [
  {
    label: "Products",
    items: results.map((p) => ({
      id: p.id,
      title: p.name,
      description: p.category,
      imageUrl: p.thumbnailUrl, // optional: thumbnail
      trailing: <Badge variant="success">In stock</Badge>, // optional: right-hand element
    })),
  },
];

<GlobalSearch groups={groups} placeholder="Search products..." onSearch={setKeyword} onSelect={(item) => push(`/products/${item.id}`)} />;
```

## EntitySwitcher & NotificationButton

```tsx
import { EntitySwitcher, NotificationButton, type NotificationItem, type SwitcherEntity } from "@ubud-ui/react-ui-kit";

const entities: SwitcherEntity[] = [{ id: "org-1", name: "PT Ubud Sejahtera", description: "Company" }];

// >1 entity → dropdown switcher; 1 entity → badge only (onClick optional); entities=[] + loading → skeleton
<EntitySwitcher entities={entities} activeId={activeId} onSwitch={(entity) => setActiveId(entity.id)} />;

const notifications: NotificationItem[] = [
  { id: 1, title: "New order", description: "Waiting for confirmation.", time: "5 minutes ago", read: false },
];

<NotificationButton
  notifications={notifications}
  onItemClick={(item) => markAsRead(item.id)}
  onMarkAllRead={() => markAllRead()}
  onViewAll={() => push("/notifications")}
/>;
```

## Example of a complete top bar layout

The left & right columns are both `flex-1` so the search stays perfectly centered:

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

A full list + detail demo (query-param filters, back/forward, refresh-safe): playground → **App Shell** section → "Open List + Detail Demo".
