import { CheckIcon } from "@heroicons/react/24/solid";
import { type ReactNode } from "react";
import { cn } from "@/libs/utils";
import { useWorkflowBoard } from "./context";

type WorkflowSelectAvatarProps<T> = {
  item: T;
  /** Avatar (atau visual lain) yang dibungkus jadi tombol select. */
  children: ReactNode;
  className?: string;
};

/**
 * Avatar merangkap checkbox (ala Gmail / seleksi maganghub): hover memunculkan
 * overlay check, klik men-toggle select item — hemat ruang dibanding checkbox
 * terpisah di kartu kanban/grid. Checkbox terpisah cukup dipakai di list view.
 *
 * Overlay ikut muncul saat hover di kartu induk bila kartu diberi class `group`.
 */
export const WorkflowSelectAvatar = <T,>({ item, children, className }: WorkflowSelectAvatarProps<T>) => {
  const { getItemId, isSelected, toggleSelect, isItemSelectable } = useWorkflowBoard<T>();
  const id = getItemId(item);
  const selected = isSelected(id);

  // Item yang tidak bisa dipilih (rule/disabled): tampilkan avatar biasa.
  if (!isItemSelectable(item)) return <span className={cn("shrink-0", className)}>{children}</span>;

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        toggleSelect(id);
      }}
      aria-label="Pilih item"
      aria-pressed={selected}
      title={selected ? "Batal pilih" : "Pilih"}
      className={cn(
        "group/select relative shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary-300",
        className,
      )}
    >
      {children}
      <span
        className={cn(
          "absolute inset-0 flex items-center justify-center rounded-full transition-opacity",
          selected
            ? "bg-primary text-primary-foreground opacity-100"
            : "bg-background/90 text-muted-foreground ring-1 ring-inset ring-border opacity-0 group-hover/select:opacity-100 group-hover:opacity-100",
        )}
      >
        <CheckIcon className="size-4" />
      </span>
    </button>
  );
};
