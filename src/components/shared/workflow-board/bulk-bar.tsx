import { Squares2X2Icon, TableCellsIcon, ViewColumnsIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { type ReactNode } from "react";
import {
  Badge,
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/shadcn";
import { cn } from "@/libs/utils";
import { useWorkflowBoard, type WorkflowViewMode } from "./context";

type WorkflowBulkBarProps = {
  /** Placeholder Select tujuan; default "Pindahkan ke...". */
  movePlaceholder?: string;
  /** Label jumlah terpilih; menerima count. Default "{n} dipilih". */
  selectedLabel?: (count: number) => ReactNode;
  /** Aksi tambahan custom di kanan Select (mis. tombol Bandingkan/Tag). */
  children?: ReactNode;
  /** Sembunyikan Select pindah state (mis. user tanpa izin proses). */
  hideMoveAction?: boolean;
  className?: string;
};

/**
 * Bulk bar floating multi-select: muncul otomatis saat ada item terpilih.
 * Select tujuan mengikuti rule workflow — state yang tidak bisa menerima
 * satupun item terpilih di-disable, lengkap dengan hint berapa item yang
 * akan ikut pindah.
 */
export const WorkflowBulkBar = ({
  movePlaceholder = "Pindahkan ke...",
  selectedLabel,
  children,
  hideMoveAction = false,
  className,
}: WorkflowBulkBarProps) => {
  const { states, selectedIds, clearSelection, getMovableSelected, moveSelected, isMutating, disabled } = useWorkflowBoard();

  if (selectedIds.size === 0) return null;

  return (
    <div className={cn("fixed bottom-6 left-1/2 z-40 -translate-x-1/2", className)}>
      <div className="flex items-center gap-2 rounded-full border bg-background px-4 py-2.5 shadow-xl">
        <Badge variant="info" className="font-semibold">
          {selectedLabel ? selectedLabel(selectedIds.size) : `${selectedIds.size} dipilih`}
        </Badge>

        {!hideMoveAction && !disabled && (
          <Select value="" onValueChange={moveSelected} disabled={isMutating}>
            <SelectTrigger className="h-8 w-[190px] text-xs">
              <SelectValue placeholder={movePlaceholder} />
            </SelectTrigger>
            <SelectContent>
              {states.map((state) => {
                const movable = getMovableSelected(state.id).length;

                return (
                  <SelectItem key={state.id} value={state.id} className="text-xs" disabled={movable === 0}>
                    <span className="flex items-center gap-1.5">
                      <span className={cn("size-2 rounded-full", state.accentClassName ?? "bg-gray-400")} />
                      {state.label}
                      {/* Hint bila hanya sebagian item terpilih yang lolos rule. */}
                      {movable > 0 && movable < selectedIds.size && <span className="text-muted-foreground">({movable})</span>}
                    </span>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        )}

        {children}

        <Button variant="ghost" size="sm" className="h-8 text-muted-foreground" aria-label="Batalkan pilihan" onClick={clearSelection}>
          <XMarkIcon className="size-4" />
        </Button>
      </div>
    </div>
  );
};

const VIEW_MODE_OPTIONS: { mode: WorkflowViewMode; label: string; icon: typeof ViewColumnsIcon }[] = [
  { mode: "kanban", label: "Kanban", icon: ViewColumnsIcon },
  { mode: "grid", label: "Grid", icon: Squares2X2Icon },
  { mode: "list", label: "List", icon: TableCellsIcon },
];

/** Switcher mode view (kanban / grid / list) terhubung ke provider. */
export const WorkflowViewSwitcher = ({ modes, className }: { modes?: WorkflowViewMode[]; className?: string }) => {
  const { viewMode, setViewMode } = useWorkflowBoard();
  const options = modes ? VIEW_MODE_OPTIONS.filter((option) => modes.includes(option.mode)) : VIEW_MODE_OPTIONS;

  return (
    <ToggleGroup
      type="single"
      variant="outline"
      value={viewMode}
      onValueChange={(value) => {
        if (value) setViewMode(value as WorkflowViewMode);
      }}
      className={className}
    >
      {options.map(({ mode, label, icon: Icon }) => (
        <ToggleGroupItem key={mode} value={mode} aria-label={label} title={label} className="h-8 px-2.5">
          <Icon className="size-4" />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
};
