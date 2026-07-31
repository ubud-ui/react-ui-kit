import { MagnifyingGlassIcon, PhotoIcon } from "@heroicons/react/24/outline";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Input } from "@/components/shadcn";
import { cn } from "@/libs/utils";
import { Spinner } from "../spinner";

export type GlobalSearchItem = {
  id: string | number;
  title: ReactNode;
  description?: ReactNode;
  /** URL gambar thumbnail di kiri baris hasil (mis. foto produk/avatar). */
  imageUrl?: string;
  /** Konten custom di kiri baris hasil — diprioritaskan di atas imageUrl. */
  leading?: ReactNode;
  /** Konten di sisi kanan baris hasil (mis. Badge status). */
  trailing?: ReactNode;
};

export type GlobalSearchGroup = {
  label: ReactNode;
  items: GlobalSearchItem[];
};

type GlobalSearchProps = {
  /** Hasil pencarian per kategori — disuplai consumer (API/dummy). */
  groups: GlobalSearchGroup[];
  /** Dipanggil (ter-debounce) setiap keyword berubah. */
  onSearch: (keyword: string) => void;
  /** Dipanggil saat item hasil diklik; dropdown otomatis tertutup. */
  onSelect?: (item: GlobalSearchItem, group: GlobalSearchGroup) => void;
  placeholder?: string;
  loading?: boolean;
  debounceMs?: number;
  emptyMessage?: string;
  className?: string;
  inputClassName?: string;
  dropdownClassName?: string;
};

/** Thumbnail item hasil dengan fallback icon bila gambar gagal dimuat. */
const ItemThumbnail = ({ src, alt }: { src: string; alt: string }) => {
  const [errored, setErrored] = useState(false);

  if (errored) {
    return (
      <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-muted-foreground">
        <PhotoIcon className="size-4" />
      </span>
    );
  }

  return (
    <img src={src} alt={alt} className="size-9 shrink-0 rounded-md border border-border object-cover" onError={() => setErrored(true)} />
  );
};

/**
 * Global search standar untuk top bar aplikasi: input dengan icon, dropdown
 * hasil berkelompok (kategori), state loading & kosong. Sumber data
 * sepenuhnya dari consumer sehingga bisa dipakai lintas aplikasi.
 */
export const GlobalSearch = ({
  groups,
  onSearch,
  onSelect,
  placeholder = "Cari...",
  loading = false,
  debounceMs = 400,
  emptyMessage,
  className,
  inputClassName,
  dropdownClassName,
}: GlobalSearchProps) => {
  const [keyword, setKeyword] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const trimmedKeyword = keyword.trim();
  const showDropdown = open && trimmedKeyword.length > 0;
  const hasResults = groups.some((group) => group.items.length > 0);

  // Debounce supaya consumer tidak menembak API di tiap ketikan.
  useEffect(() => {
    const handler = setTimeout(() => onSearch(trimmedKeyword), debounceMs);
    return () => clearTimeout(handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trimmedKeyword, debounceMs]);

  useEffect(() => {
    const handleClickOutside = (event: globalThis.MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (item: GlobalSearchItem, group: GlobalSearchGroup) => {
    setOpen(false);
    setKeyword("");
    onSelect?.(item, group);
  };

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <div className="relative">
        <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={keyword}
          placeholder={placeholder}
          className={cn("h-9 pl-9", loading && "pr-9", inputClassName)}
          onChange={(event) => {
            setKeyword(event.target.value);
            setOpen(event.target.value.trim().length > 0);
          }}
          onFocus={() => {
            if (trimmedKeyword.length > 0) setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
          }}
        />
        {loading && <Spinner className="absolute right-3 top-1/2 size-4 -translate-y-1/2" />}
      </div>

      {showDropdown && (
        <div
          className={cn(
            "absolute left-0 right-0 top-full z-50 mt-1 max-h-[400px] overflow-y-auto rounded-lg border bg-popover text-popover-foreground shadow-lg",
            dropdownClassName,
          )}
        >
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Spinner />
            </div>
          ) : !hasResults ? (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">
              {emptyMessage ?? `Tidak ada hasil untuk "${trimmedKeyword}"`}
            </div>
          ) : (
            groups
              .filter((group) => group.items.length > 0)
              .map((group, groupIndex) => (
                <div key={groupIndex}>
                  <div className="sticky top-0 border-b bg-muted px-4 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {group.label}
                  </div>
                  {group.items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item, group)}
                      className="flex w-full cursor-pointer items-center justify-between gap-2.5 px-4 py-3 text-left transition-colors hover:bg-accent hover:text-accent-foreground"
                    >
                      {item.leading ??
                        (item.imageUrl && <ItemThumbnail src={item.imageUrl} alt={typeof item.title === "string" ? item.title : ""} />)}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{item.title}</span>
                        {item.description && <span className="block truncate text-xs text-muted-foreground">{item.description}</span>}
                      </span>
                      {item.trailing}
                    </button>
                  ))}
                </div>
              ))
          )}
        </div>
      )}
    </div>
  );
};
