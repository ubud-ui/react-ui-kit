import { Button, ButtonProps, Input, Popover, PopoverContent, PopoverTrigger } from "@/components/shadcn";
import { cn } from "@/libs/utils";
import { XCircleIcon } from "@heroicons/react/24/outline";
import { PopoverContentProps } from "@radix-ui/react-popover";
import { CheckIcon, ChevronDown } from "lucide-react";
import React, { KeyboardEvent, MouseEvent, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { SearchInput } from "../search-input";

export type ComboboxOption = { value: any; label: string };

export type ComboboxProps = {
  onChange: (value: ComboboxOption) => void;
  onSearch?: (keyword: string) => void;
  options: ComboboxOption[];
  initialValue?: ComboboxOption | null;
  excludedOptions?: string[];
  buttonProps?: ButtonProps;
  popoverContentProps?: PopoverContentProps;
  inputProps?: React.ComponentProps<"input">;
  placeholder?: string;
  fallbackText?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  customableSearch?: boolean;
  customableSearchPlaceholder?: string;
  appendIcon?: React.ReactNode;
  prependIcon?: React.ReactNode;
  clearable?: boolean;
  onClear?: () => void;
};

export const Combobox = ({
  onChange,
  onSearch,
  options,
  initialValue,
  excludedOptions,
  buttonProps,
  popoverContentProps,
  inputProps,
  placeholder = "Pilih opsi...",
  fallbackText = "Tidak ada data ditemukan",
  searchable,
  searchPlaceholder = "Cari opsi...",
  customableSearch,
  customableSearchPlaceholder = "Cari ",
  appendIcon,
  prependIcon,
  clearable,
  onClear,
}: ComboboxProps) => {
  const [keyword, setKeyword] = useState("");
  const searchInputRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [searchInputWidth, setSearchInputWidth] = useState<number | undefined>();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<ComboboxOption | null>(initialValue || null);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  useEffect(() => {
    if (initialValue && initialValue.label) {
      setKeyword(initialValue.label);
    } else {
      setKeyword("");
    }

    setValue(initialValue || null);
  }, [initialValue]);

  useLayoutEffect(() => {
    if (searchInputRef.current) {
      const updateWidth = () => setSearchInputWidth(searchInputRef.current!.offsetWidth);
      updateWidth();

      window.addEventListener("resize", updateWidth);
      return () => window.removeEventListener("resize", updateWidth);
    }
  }, [setSearchInputWidth]);

  const handleSearch = (val: string) => {
    setKeyword(val);
    if (onSearch) {
      onSearch(val);
    }
  };

  const handleChange = (val: ComboboxOption) => {
    if (val) {
      setValue(val);
      setKeyword(val.label);
      onChange(val);
      setOpen(false);
    }
  };

  const handleChangePrimitive = (val: string) => {
    if (val) {
      setValue({ value: null, label: val });
      setKeyword(val);
      onChange({ value: null, label: val });
      setOpen(false);
    }
  };

  const handleClear = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event) {
      event.stopPropagation();
      setValue(null);
      setKeyword("");
      if (onClear) {
        onClear();
      }
    }
  };

  // ─── Keyboard navigation ──────────────────────────────────────────────────
  // Flat navigation list: [create row?] + visible options.
  const visibleOptions = useMemo(
    () => options.filter((item) => (excludedOptions ? !excludedOptions.some((it) => it === item.value) : true)),
    [options, excludedOptions],
  );
  const showCreateRow = !!customableSearch && !!keyword;
  const navigationCount = (showCreateRow ? 1 : 0) + visibleOptions.length;

  // Reset highlight whenever the list content changes.
  useEffect(() => {
    setHighlightedIndex(-1);
  }, [options, keyword, open]);

  // Keep the highlighted row visible while navigating with arrow keys.
  useEffect(() => {
    if (highlightedIndex < 0 || !listRef.current) return;
    const el = listRef.current.querySelector<HTMLElement>(`[data-nav-index="${highlightedIndex}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [highlightedIndex]);

  const activateHighlighted = () => {
    if (showCreateRow && highlightedIndex === 0) {
      handleChangePrimitive(keyword);
      return;
    }
    const option = visibleOptions[highlightedIndex - (showCreateRow ? 1 : 0)];
    if (option) handleChange(option);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setHighlightedIndex((prev) => (navigationCount ? (prev + 1) % navigationCount : -1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setHighlightedIndex((prev) => (navigationCount ? (prev - 1 + navigationCount) % navigationCount : -1));
        break;
      case "Enter":
        event.preventDefault();
        if (highlightedIndex >= 0) {
          activateHighlighted();
        } else if (customableSearch && keyword) {
          handleChangePrimitive(keyword);
        }
        break;
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          ref={searchInputRef}
          variant="outline"
          role="combobox"
          aria-expanded={open}
          {...(buttonProps || {})}
          className={cn(
            // Samakan dengan SelectTrigger: h-9, text-sm normal, bg transparan
            // tanpa hover accent, focus ring primary, disabled bg-muted.
            "h-9 w-full justify-between gap-2 flex-nowrap whitespace-nowrap truncate rounded-md border border-input bg-transparent px-3 py-2 text-sm font-normal shadow-sm cursor-pointer hover:bg-transparent hover:text-foreground focus-visible:ring-1 focus-visible:ring-primary disabled:bg-muted disabled:text-muted-foreground",
            buttonProps?.className,
          )}
        >
          {prependIcon && <label className="h-full flex items-center gap-3 sticky right-0 cursor-pointer min-w-5">{prependIcon}</label>}
          <Input
            value={value?.label || ""}
            placeholder={placeholder}
            readOnly
            {...(inputProps || {})}
            className={cn(
              "m-0 h-auto px-0 border-0 text-sm truncate focus-visible:ring-0 shadow-none cursor-pointer",
              inputProps?.className,
            )}
          />
          {clearable && value?.label ? (
            <a className="h-full flex items-center gap-3 sticky right-0 cursor-pointer min-w-4" onClick={handleClear}>
              <XCircleIcon className="size-4 min-w-4 opacity-50 hover:opacity-100" />
            </a>
          ) : appendIcon ? (
            <label className="h-full flex items-center gap-3 sticky right-0 cursor-pointer min-w-5">{appendIcon}</label>
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="p-0"
        align="start"
        {...(popoverContentProps || {})}
        style={{
          width: searchInputWidth ? `${searchInputWidth}px` : "100%",
          ...(popoverContentProps?.style || {}),
        }}
      >
        {searchable && (
          <SearchInput
            value={keyword}
            className="sticky top-[1px] p-1 bg-popover"
            inputClassName="bg-popover px-3 text-sm h-9 rounded-tr-lg rounded-br-lg"
            buttonClassName="hidden"
            onSearch={handleSearch}
            onKeyDown={handleKeyDown}
            autoFocus
            placeholder={searchPlaceholder || placeholder}
          />
        )}
        <div ref={listRef} className="max-h-[300px] overflow-y-auto p-1">
          {showCreateRow && (
            <a
              data-nav-index={0}
              onClick={() => handleChangePrimitive(keyword)}
              onMouseEnter={() => setHighlightedIndex(0)}
              className={cn(
                "cursor-pointer flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm",
                highlightedIndex === 0 ? "bg-accent text-accent-foreground" : "hover:bg-accent hover:text-accent-foreground",
              )}
            >
              {customableSearchPlaceholder} <strong>{keyword}</strong>
            </a>
          )}
          {visibleOptions.length > 0
            ? visibleOptions.map((option, index) => {
                const navIndex = index + (showCreateRow ? 1 : 0);
                return (
                  <a
                    key={option.value}
                    data-nav-index={navIndex}
                    onClick={() => handleChange(option)}
                    onMouseEnter={() => setHighlightedIndex(navIndex)}
                    className={cn(
                      "cursor-pointer flex items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-sm",
                      highlightedIndex === navIndex ? "bg-accent text-accent-foreground" : "hover:bg-accent hover:text-accent-foreground",
                    )}
                  >
                    <span className="flex-1">{option.label}</span>
                    <CheckIcon className={cn("ml-2 size-4 min-w-4", value?.value === option.value ? "opacity-100" : "opacity-0")} />
                  </a>
                );
              })
            : !showCreateRow && (
                <div className="flex items-center justify-center text-center text-sm text-muted-foreground py-6 px-4">{fallbackText}</div>
              )}
        </div>
      </PopoverContent>
    </Popover>
  );
};
