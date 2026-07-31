import { CheckIcon, ComputerDesktopIcon, MoonIcon, SunIcon } from "@heroicons/react/24/outline";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/shadcn";
import type { ThemeMode } from "@/libs/hooks/use-theme-mode";
import type { SidebarTemplateThemeControl } from "./types";

const THEME_OPTIONS: { value: ThemeMode; label: string; icon: typeof SunIcon }[] = [
  { value: "light", label: "Terang", icon: SunIcon },
  { value: "dark", label: "Gelap", icon: MoonIcon },
  { value: "system", label: "Sistem", icon: ComputerDesktopIcon },
];

/**
 * Theme picker di rail bawah — icon-box + tooltip mengikuti styling item rail
 * lain. Menawarkan light/dark plus "system" yang mengikuti preferensi OS live.
 */
export const ThemeSwitcher = ({ control }: { control: SidebarTemplateThemeControl }) => {
  const { theme, resolvedTheme, setTheme } = control;

  // Icon trigger mencerminkan preferensi: sun/moon eksplisit, atau monitor
  // saat mengikuti OS.
  const TriggerIcon = theme === "system" ? ComputerDesktopIcon : resolvedTheme === "dark" ? MoonIcon : SunIcon;

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <button type="button" aria-label="Ubah tema tampilan" className="[&:hover_.icon-box]:bg-gray-100 py-1 relative w-full">
              <div className="relative p-1 flex flex-col items-center gap-1 text-center">
                <div className="icon-box rounded-xl relative p-2 transition-colors">
                  <TriggerIcon className="size-6 min-w-6" />
                </div>
              </div>
            </button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent side="right" sideOffset={12} className="bg-gray-900 text-white rounded-lg px-3 py-2 shadow-xl max-w-56">
          <p className="text-sm font-semibold leading-tight">Tema Tampilan</p>
          <p className="text-xs text-white/70 mt-0.5">Terang, gelap, atau ikuti sistem</p>
        </TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end" side="right" className="w-44">
        <DropdownMenuLabel className="text-xs font-semibold uppercase tracking-wider text-gray-400">Tema Tampilan</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {THEME_OPTIONS.map((option) => (
          <DropdownMenuItem key={option.value} onClick={() => setTheme(option.value)} className="cursor-pointer">
            <option.icon className="h-4 w-4 mr-2" />
            {option.label}
            {theme === option.value && <CheckIcon className="h-4 w-4 ml-auto text-primary-600" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
