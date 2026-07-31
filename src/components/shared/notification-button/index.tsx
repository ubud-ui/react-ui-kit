import { BellIcon, BellSlashIcon } from "@heroicons/react/24/outline";
import type { ReactNode } from "react";
import { Button, Popover, PopoverContent, PopoverTrigger } from "@/components/shadcn";
import { cn } from "@/libs/utils";
import { Spinner } from "../spinner";

export type NotificationItem = {
  id: string | number;
  title: ReactNode;
  description?: ReactNode;
  /** Waktu relatif/absolut, mis. "5 menit lalu". */
  time?: ReactNode;
  read?: boolean;
  /** Icon custom di kiri item (mis. avatar pengirim). */
  icon?: ReactNode;
};

type NotificationButtonProps = {
  notifications: NotificationItem[];
  loading?: boolean;
  /** Override jumlah badge; default dihitung dari item yang belum dibaca. */
  unreadCount?: number;
  title?: ReactNode;
  emptyMessage?: string;
  onItemClick?: (item: NotificationItem) => void;
  onMarkAllRead?: () => void;
  /** Bila diisi, footer "Lihat semua notifikasi" ditampilkan. */
  onViewAll?: () => void;
  markAllLabel?: string;
  viewAllLabel?: string;
  className?: string;
};

/**
 * Tombol icon notifikasi untuk top bar: bell + badge jumlah belum dibaca,
 * klik membuka popup daftar notifikasi (header + aksi tandai semua dibaca,
 * list scrollable dengan penanda unread, footer lihat semua).
 */
export const NotificationButton = ({
  notifications,
  loading = false,
  unreadCount,
  title = "Notifikasi",
  emptyMessage = "Belum ada notifikasi",
  onItemClick,
  onMarkAllRead,
  onViewAll,
  markAllLabel = "Tandai semua dibaca",
  viewAllLabel = "Lihat semua notifikasi",
  className,
}: NotificationButtonProps) => {
  const unread = unreadCount ?? notifications.filter((item) => !item.read).length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          aria-label={typeof title === "string" ? title : "Notifikasi"}
          className={cn("relative h-9 w-9 shrink-0", className)}
        >
          <BellIcon className="size-5" />
          {unread > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold leading-none text-danger-foreground">
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0 sm:w-96">
        <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
          <span className="text-sm font-semibold">{title}</span>
          {onMarkAllRead && unread > 0 && (
            <button type="button" className="text-xs font-medium text-primary transition-opacity hover:opacity-80" onClick={onMarkAllRead}>
              {markAllLabel}
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-10">
            <Spinner />
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-10 text-center">
            <BellSlashIcon className="size-8 text-muted-foreground/50" />
            <span className="text-sm text-muted-foreground">{emptyMessage}</span>
          </div>
        ) : (
          <div className="max-h-96 divide-y divide-border overflow-y-auto">
            {notifications.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onItemClick?.(item)}
                className={cn(
                  "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-accent",
                  !item.read && "bg-primary-50",
                )}
              >
                {item.icon ?? (
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-600">
                    <BellIcon className="size-4" />
                  </span>
                )}
                <span className="min-w-0 flex-1 space-y-0.5">
                  <span className={cn("block text-sm leading-snug", item.read ? "font-normal" : "font-medium")}>{item.title}</span>
                  {item.description && <span className="line-clamp-2 block text-xs text-muted-foreground">{item.description}</span>}
                  {item.time && <span className="block text-[11px] text-muted-foreground/80">{item.time}</span>}
                </span>
                {!item.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-label="Belum dibaca" />}
              </button>
            ))}
          </div>
        )}

        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="block w-full border-t px-4 py-2.5 text-center text-sm font-medium text-primary transition-colors hover:bg-accent"
          >
            {viewAllLabel}
          </button>
        )}
      </PopoverContent>
    </Popover>
  );
};
