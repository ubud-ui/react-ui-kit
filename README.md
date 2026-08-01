# 🧱 @ubud-ui/react-ui-kit

**Ubud UI React UI Kit** — a reusable React component library for building modern web applications.  
Powered by **Radix UI**, **TailwindCSS**, and **shadcn/ui**, compiled using **tsup** for maximum compatibility.

---

## 🚀 Features

- ✅ Built on top of **Radix UI primitives**
- 🎨 Styled with **TailwindCSS** + `tailwind-merge`
- 🧩 Variant system with **class-variance-authority (CVA)**
- 🔥 Dual ESM + CJS build via **tsup**
- 🧱 Works seamlessly across React apps (Next.js, Vite, CRA)

---

## 📦 Installation

```bash
npm install @ubud-ui/react-ui-kit
```

## 🧰 Initial Setup (for new projects)

If your project does not yet have Tailwind or shadcn configured, follow these steps:

### 1. Add the dependency

```bash
npx tailwindcss init -p
```

### 2. Update your tailwind.config.js:

```javascript
const base = require("@ubud-ui/react-ui-kit/tailwind");

/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [base],
  content: ["./node_modules/@ubud-ui/react-ui-kit/**/*.{js,ts,jsx,tsx}", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [require("tailwindcss-animate")],
};
```

### 3. Import the global stylesheet:

In your main.tsx or app entry file:

```tsx
import "@ubud-ui/react-ui-kit/outputs/styles.css";
```

for override variables you can remap all colors in your project global.css or main.css or index.css

```css
:root {
  --background: 0 0% 100%;
  --body: 0 0% 98%;
  --foreground: 0 0% 3.9%;
  --card: 0 0% 100%;
  --card-foreground: 0 0% 3.9%;
  --popover: 0 0% 100%;
  --popover-foreground: 0 0% 3.9%;
  --primary: 202 89% 47%;
  --primary-foreground: 234 100% 98%;
  --secondary: 0 0% 96.1%;
  --secondary-foreground: 0 0% 9%;
  --muted: 0 0% 96.1%;
  --muted-foreground: 0 0% 45.1%;
  --accent: 0 0% 96.1%;
  --accent-foreground: 0 0% 9%;
  --destructive: 0 84.2% 60.2%;
  --destructive-foreground: 0 0% 98%;
  --border: 0 0% 89.8%;
  --input: 0 0% 89.8%;
  --ring: 0 0% 3.9%;
  --chart-1: oklch(0.646 0.222 41.116);
  --chart-2: oklch(0.6 0.118 184.704);
  --chart-3: oklch(0.398 0.07 227.392);
  --chart-4: oklch(0.828 0.189 84.429);
  --chart-5: oklch(0.769 0.188 70.08);
  --radius: 0.75rem;
  --sidebar-background: 0 0% 98%;
  --sidebar-foreground: 240 5.3% 26.1%;
  --sidebar-primary: 240 5.9% 10%;
  --sidebar-primary-foreground: 0 0% 98%;
  --sidebar-accent: 240 4.8% 95.9%;
  --sidebar-accent-foreground: 240 5.9% 10%;
  --sidebar-border: 220 13% 91%;
  --sidebar-ring: 217.2 91.2% 59.8%;
}
.dark {
  --sidebar-background: 240 5.9% 10%;
  --sidebar-foreground: 240 4.8% 95.9%;
  --sidebar-primary: 224.3 76.3% 48%;
  --sidebar-primary-foreground: 0 0% 100%;
  --sidebar-accent: 240 3.7% 15.9%;
  --sidebar-accent-foreground: 240 4.8% 95.9%;
  --sidebar-border: 240 3.7% 15.9%;
  --sidebar-ring: 217.2 91.2% 59.8%;
}
```

### 4. Custom scrollbar (optional)

The ui-kit ships a macOS-style scrollbar (thin, rounded thumb, transparent track, theme-aware colors) so scrollbars look the same on Windows, Linux, and macOS. It is **opt-in** — importing `styles.css` never overrides your app's native scrollbars by itself.

Add the `custom-scrollbar` class to `<html>` or `<body>`; it applies to that element and all of its descendants:

```html
<body class="custom-scrollbar">
  <div id="root"></div>
</body>
```

```tsx
// Next.js App Router — app/layout.tsx
<html lang="en">
  <body className="custom-scrollbar">{children}</body>
</html>
```

- Put it on `<html>` if you also want the page-level (viewport) scrollbar styled.
- Scoped usage works too: apply it to a single scroll container instead of the whole document.
- To hide a scrollbar entirely (while keeping the scrolling), use the `no-scrollbar` utility — it still wins over `custom-scrollbar`.

## Usage Example

```tsx
import { Button } from "@ubud-ui/react-ui-kit";

export function Example() {
  return <Button variant="default">Click Me</Button>;
}
```

### Next.js (App Router)

The whole bundle is already marked `"use client"`, so ui-kit components can be imported from a Client Component as well as from a Server Component (Next automatically treats them as a client boundary) — no need to add `"use client"` yourself or configure `transpilePackages`.

## 📚 Component Docs

Every component has markdown documentation in the [`docs/`](./docs) folder — imports, props, usage examples, and "which one to use when" guidance. Suitable to be read directly by developers as well as AI Agents in consumer apps (point the agent at `node_modules/@ubud-ui/react-ui-kit/docs/*.md` or at this repo).

### General

| Docs                                         | Components                             |
| -------------------------------------------- | -------------------------------------- |
| [Button](./docs/button.md)                   | `Button` — variants, sizes, `asChild`  |
| [Badge & Alert](./docs/badge-alert.md)       | `Badge` (12 variants + shape), `Alert` |
| [Avatar & Tooltip](./docs/avatar-tooltip.md) | `Avatar`, `Tooltip`                    |

### Form & Input

| Docs                                 | Components                                                                                    |
| ------------------------------------ | --------------------------------------------------------------------------------------------- |
| [Input](./docs/input.md)             | `Input`, `Label`, `Textarea`, `PasswordInput`, `CurrencyInput`, `InputOTP`, `GeotaggingInput` |
| [Selection](./docs/selection.md)     | `Select`, `Checkbox`, `RadioGroup`, `Switch`, `Slider`, `Toggle`, `ToggleGroup`               |
| [Date Picker](./docs/date-picker.md) | `DatePicker`, `DateRangePicker`, `Calendar`                                                   |
| [Combobox](./docs/combobox.md)       | `Combobox` — searchable select, server-side search                                            |
| [Form Standard](./docs/form.md)      | `Form`, `FormField`, `FormSection` — standard form rules (RHF + zod)                          |

### Data Display

| Docs                                             | Components                                                          |
| ------------------------------------------------ | ------------------------------------------------------------------- |
| [Table & Pagination](./docs/table-pagination.md) | `Table`, `Pagination`                                               |
| [Accordion & Tabs](./docs/accordion-tabs.md)     | `Accordion`, `Tabs`                                                 |
| [Feedback](./docs/feedback.md)                   | `Progress`, `Skeleton`, `SkeletonLoader`, `Spinner`                 |
| [Carousel](./docs/carousel.md)                   | `Carousel` (embla)                                                  |
| [Workflow Board](./docs/workflow-board.md)       | `WorkflowBoardProvider`, kanban/grid/list view, bulk bar, load-more |

### Overlay

| Docs                                             | Components                                    |
| ------------------------------------------------ | --------------------------------------------- |
| [Dialog](./docs/dialog.md)                       | `Dialog`, `ConfirmationDialog`, `AlertDialog` |
| [Sheet & Drawer](./docs/sheet-drawer.md)         | `Sheet`, `FloatingSheet`, `Drawer`            |
| [Dropdown & Popover](./docs/dropdown-popover.md) | `DropdownMenu`, `Popover`, `HoverCard`        |
| [Toast](./docs/toast.md)                         | `Toaster` + `toast` (sonner)                  |

### Layout & Integration

| Docs                                           | Components                                                                                                         |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| [Sidebar Template](./docs/sidebar-template.md) | `SidebarTemplate` — complete app shell: rail, menu, app switcher, theme, topbar                                    |
| [App Shell](./docs/app-shell.md)               | `NavigationProvider`, `NavigationButtons`, `BreadcrumbNav`, `GlobalSearch`, `EntitySwitcher`, `NotificationButton` |
| [Storage](./docs/storage.md)                   | `StorageProvider`, `StorageFileUploader`, `useStorageFiles`                                                        |
| [Chunk Storage](./docs/chunk-storage.md)       | `ChunkStorageProvider`, `ChunkStorageFileUploader`, `useChunkStorage` — large file upload per chunk                |

> An interactive demo of every component is available in the playground: `npm run dev:playground`.

## 🌙 Dark Mode & Themed Palettes

Dark mode is class-based: add the `dark` class to `<html>` and every component adapts automatically.

All common Tailwind palettes (`white`, `gray`, `neutral`, `red`, `green`, `emerald`, `amber`, `blue`, `sky`, `violet`, `teal`, `cyan`) are remapped to CSS variables (`--tw-{name}-{shade}`), so hardcoded classes like `bg-white`, `text-gray-500`, or `bg-amber-50` follow the active theme out of the box — light values match the standard Tailwind palette, dark values are mirrored automatically.

To re-theme a palette in your project, just override the variables in your global CSS:

```css
:root {
  /* custom gray for light mode (RGB triplets) */
  --tw-gray-50: 250 250 250;
}

.dark {
  /* custom gray for dark mode */
  --tw-gray-50: 30 30 34;
}
```

Brand scales (`--primary-*`, `--secondary-*`, `--tertiary-*`, `--quaternary-*`, in HSL) can be overridden the same way.

### Theme Generator

All palette variables are generated by a single script — the single source of truth for the color system:

```bash
npm run generate:theme   # writes src/styles/theme-palette.css
```

The generator (`scripts/generate-theme-palette.cjs`) applies three strategies:

- **Light values** are pulled programmatically from `tailwindcss/colors`, always in sync with the standard palette.
- **Accent palettes** (red, green, amber, …) are **mirrored** in dark mode (50 ↔ 950, 100 ↔ 900, …), preserving contrast pairings like `bg-red-50 text-red-700`.
- **Gray/neutral** use a hand-tuned zinc ladder in dark mode (a pure mirror would make `gray-50` far too dark for surfaces), and **brand scales** are mirrored with foregrounds pinned to the lightest shade so text on solid colors stays readable.

To build a fully custom theme, consumer apps can either override CSS variables directly (as shown above), or copy the generator script (shipped in the npm package at `scripts/generate-theme-palette.cjs`), adjust the `THEME` config, and load the generated CSS **after** the ui-kit's `styles.css` so it wins the cascade.

## 🏗️ Local Development

To explore or modify the UI Kit locally:

```bash
git clone https://github.com/ubud-ui/react-ui-kit.git
cd react-ui-kit
npm install
npm run dev:playground
```

Then open http://localhost:4200 in your browser.

Prefer not to run it locally? Check out the live playground to explore all components interactively:
**https://ubud-ui.github.io/react-ui-kit/**

## ⚙️ Available Commands

| Command                      | Description                                            |
| ---------------------------- | ------------------------------------------------------ |
| `npm run build`              | Build library (ESM, CJS, and type definitions) + CSS   |
| `npm run build:css`          | Build Tailwind stylesheet to `outputs/styles.css`      |
| `npm run generate:theme`     | Regenerate `src/styles/theme-palette.css` palettes     |
| `npm run dev`                | Start tsup in watch mode                               |
| `npm run dev:playground`     | Run Vite playground locally at port 4200               |
| `npm run build:playground`   | Build playground for GitHub Pages (`dist-playground/`) |
| `npm run preview:playground` | Preview the playground production build locally        |
| `npm test`                   | Placeholder (no tests yet)                             |

## 🧑‍💻 Maintainers

- Author: Michael Reynald
- Repository: [ubud-ui/react-ui-kit](https://github.com/ubud-ui/react-ui-kit)

## 🪪 License

ISC License © Ubud UI
