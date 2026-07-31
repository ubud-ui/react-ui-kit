import { BuildingOffice2Icon, CheckIcon, ChevronRightIcon, ChevronUpDownIcon } from "@heroicons/react/24/outline";
import { useState, type ReactNode } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/shadcn";
import { cn } from "@/libs/utils";

export type SwitcherEntity = {
  id: string;
  name: string;
  /** Teks kecil di bawah nama (mis. tipe: "Perusahaan", "Kementerian / Lembaga"). */
  description?: string;
  logoUrl?: string;
};

type EntitySwitcherProps = {
  entities: SwitcherEntity[];
  /** Id entity aktif; default entity pertama. */
  activeId?: string | null;
  /** Dipanggil saat user memilih entity lain dari dropdown (multi entity). */
  onSwitch?: (entity: SwitcherEntity) => void;
  /** Dipanggil saat badge diklik ketika hanya ada 1 entity (mis. buka profil). */
  onClick?: (entity: SwitcherEntity) => void;
  loading?: boolean;
  /** Icon fallback ketika entity tidak punya logo. */
  fallbackIcon?: ReactNode;
  /** Label heading di dropdown. */
  menuLabel?: ReactNode;
  className?: string;
};

/** Logo dengan fallback icon bila URL kosong / gagal dimuat. */
const EntityLogo = ({ entity, fallbackIcon, className }: { entity: SwitcherEntity; fallbackIcon?: ReactNode; className?: string }) => {
  const [errored, setErrored] = useState(false);

  return (
    <span
      className={cn(
        "flex h-full w-9 shrink-0 items-center justify-center overflow-hidden border-r border-border bg-background p-1",
        className,
      )}
    >
      {entity.logoUrl && !errored ? (
        <img src={entity.logoUrl} alt={entity.name} className="size-full object-contain" onError={() => setErrored(true)} />
      ) : (
        <span className="flex size-full items-center justify-center rounded-sm bg-primary-100 p-1.5 text-primary-700">
          {fallbackIcon ?? <BuildingOffice2Icon className="size-full" />}
        </span>
      )}
    </span>
  );
};

/**
 * Badge identitas + switcher entity aktif untuk top bar (organizer, employer,
 * role, dsb). Bila hanya ada 1 entity → tampil sebagai badge saja (klik =
 * onClick, mis. ke halaman profil). Bila lebih dari 1 → badge menjadi trigger
 * dropdown untuk berpindah entity aktif.
 */
export const EntitySwitcher = ({
  entities,
  activeId,
  onSwitch,
  onClick,
  loading = false,
  fallbackIcon,
  menuLabel = "Pilih akun aktif",
  className,
}: EntitySwitcherProps) => {
  const active = entities.find((entity) => entity.id === activeId) ?? entities[0];

  if (loading || !active) {
    return (
      <div
        className={cn(
          "flex h-9 animate-pulse items-center gap-2 overflow-hidden rounded-lg border border-border bg-muted pr-2.5",
          className,
        )}
      >
        <div className="h-full w-9 bg-muted-foreground/20" />
        <div className="hidden h-2.5 w-24 rounded bg-muted-foreground/20 sm:block" />
      </div>
    );
  }

  const badgeClass =
    "group flex h-9 items-center gap-2 overflow-hidden rounded-lg border border-border bg-background pr-2 text-left transition-colors";
  const interactiveClass = "cursor-pointer hover:border-primary-200 hover:bg-primary-50";

  const badgeContent = (
    <>
      <EntityLogo key={active.id} entity={active} fallbackIcon={fallbackIcon} />
      <span className="hidden min-w-0 sm:block">
        <span className="block max-w-[160px] truncate text-sm font-medium leading-tight">{active.name}</span>
        {active.description && (
          <span className="block max-w-[160px] truncate text-[11px] leading-tight text-muted-foreground">{active.description}</span>
        )}
      </span>
    </>
  );

  // Single entity: badge saja — tanpa dropdown switch.
  if (entities.length <= 1) {
    if (!onClick) {
      return (
        <div title={active.name} className={cn(badgeClass, className)}>
          {badgeContent}
        </div>
      );
    }

    return (
      <button type="button" title={active.name} onClick={() => onClick(active)} className={cn(badgeClass, interactiveClass, className)}>
        {badgeContent}
        <ChevronRightIcon className="hidden size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary sm:block" />
      </button>
    );
  }

  // Multi entity: badge menjadi trigger dropdown switcher.
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" title={active.name} className={cn(badgeClass, interactiveClass, className)}>
          {badgeContent}
          <ChevronUpDownIcon className="size-3.5 shrink-0 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{menuLabel}</DropdownMenuLabel>
        {entities.map((entity) => {
          const isActive = entity.id === active.id;

          return (
            <DropdownMenuItem
              key={entity.id}
              className="cursor-pointer gap-2.5 py-2"
              onClick={() => {
                if (!isActive) onSwitch?.(entity);
              }}
            >
              <EntityLogo entity={entity} fallbackIcon={fallbackIcon} className="h-9 w-9 rounded-md border border-border" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{entity.name}</span>
                {entity.description && <span className="block truncate text-xs text-muted-foreground">{entity.description}</span>}
              </span>
              {isActive && <CheckIcon className="size-4 shrink-0 text-primary" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
