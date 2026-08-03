import { ArrowTopRightOnSquareIcon, CheckIcon, ChevronUpDownIcon } from "@heroicons/react/24/outline";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/shadcn";
import type { SidebarTemplateApp } from "./types";

const AppLogo = ({ item }: { item: SidebarTemplateApp }) => (
  <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-white">
    {item.logo ? (
      item.logo
    ) : item.logoSrc ? (
      <img src={item.logoSrc} alt={item.name} className="size-7 object-contain" />
    ) : (
      <span className="text-sm font-semibold text-gray-500">{item.name.charAt(0).toUpperCase()}</span>
    )}
  </span>
);

/**
 * App switcher di bagian bawah panel sidebar — popup agar footprint tetap
 * kecil saat daftar aplikasi bertambah. Daftar aplikasi sepenuhnya dari props
 * consumer; item dengan `onClick` menavigasi internal (SPA), item dengan
 * `url` dibuka sebagai app eksternal di tab baru.
 */
export const AppSwitcher = ({ apps, label = "Aplikasi" }: { apps: SidebarTemplateApp[]; label?: string }) => {
  const items = apps.filter((item) => item.isCurrent || item.url || item.onClick);
  const currentApp = items.find((item) => item.isCurrent);
  const otherApps = items.filter((item) => !item.isCurrent);

  if (!currentApp) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex w-full items-center gap-3 rounded-xl border border-gray-200 bg-white p-2.5 text-left transition-colors hover:border-primary-200 hover:bg-primary-50">
          <AppLogo item={currentApp} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-gray-900">{currentApp.name}</p>
            <p className="truncate text-xs text-muted-foreground">{currentApp.description}</p>
          </div>
          <ChevronUpDownIcon className="size-4 shrink-0 text-gray-400" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="top" sideOffset={8} className="w-64">
        <DropdownMenuLabel className="text-xs font-semibold uppercase tracking-wider text-gray-400">{label}</DropdownMenuLabel>
        <DropdownMenuItem disabled className="gap-3 opacity-100">
          <AppLogo item={currentApp} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-gray-900">{currentApp.name}</p>
            <p className="truncate text-xs text-muted-foreground">{currentApp.description}</p>
          </div>
          <CheckIcon className="size-4 shrink-0 text-primary-600" />
        </DropdownMenuItem>
        {otherApps.length > 0 && <DropdownMenuSeparator />}
        {otherApps.map((item) =>
          item.onClick ? (
            // Internal app: navigasi SPA via callback consumer.
            <DropdownMenuItem key={item.id} className="cursor-pointer gap-3" onClick={item.onClick}>
              <AppLogo item={item} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-gray-900">{item.name}</p>
                <p className="truncate text-xs text-muted-foreground">{item.description}</p>
              </div>
            </DropdownMenuItem>
          ) : (
            // External app: buka di tab baru.
            <DropdownMenuItem key={item.id} asChild className="cursor-pointer gap-3">
              <a href={item.url} target="_blank" rel="noopener noreferrer">
                <AppLogo item={item} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-gray-900">{item.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{item.description}</p>
                </div>
                <ArrowTopRightOnSquareIcon className="size-4 shrink-0 text-gray-300" />
              </a>
            </DropdownMenuItem>
          ),
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
