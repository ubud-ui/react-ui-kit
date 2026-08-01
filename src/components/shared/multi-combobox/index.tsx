import { Badge, Button, Input, Popover, PopoverContent, PopoverTrigger } from "@/components/shadcn";
import { cn } from "@/libs/utils";
import { XCircleIcon } from "@heroicons/react/24/outline";
import { PopoverContentProps } from "@radix-ui/react-popover";
import { CheckIcon, ChevronDown, PlusIcon, XIcon } from "lucide-react";
import React, { KeyboardEvent, MouseEvent, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ComboboxOption } from "../combobox";

export type MultiComboboxProps = {
  onChange: (value: ComboboxOption[]) => void;
  onSearch?: (keyword: string) => void;
  options: ComboboxOption[];
  initialValue?: ComboboxOption[] | null;
  excludedOptions?: string[];
  popoverContentProps?: PopoverContentProps;
  placeholder?: string;
  fallbackText?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  /** Allow creating a new option from the typed keyword (shows a "create" row). */
  customableSearch?: boolean;
  customableSearchPlaceholder?: string;
  /**
   * Pure free-typing mode (e.g. email contacts): the field becomes a tag
   * input — type a value then press Enter or Tab to add it as a chip.
   * Options list is not shown in this mode.
   */
  freeInput?: boolean;
  /** Optional validator for freeInput mode (e.g. email format check). */
  validate?: (value: string) => boolean;
  clearable?: boolean;
  onClear?: () => void;
  className?: string;
  disabled?: boolean;
  maxSelections?: number;
};

export const MultiCombobox = ({
  onChange,
  onSearch,
  options,
  initialValue,
  excludedOptions,
  popoverContentProps,
  placeholder = "Select options...",
  fallbackText = "No results found",
  searchable = true,
  searchPlaceholder = "Search options...",
  customableSearch = false,
  customableSearchPlaceholder = "Add ",
  freeInput = false,
  validate,
  clearable = true,
  onClear,
  className,
  disabled = false,
  maxSelections,
}: MultiComboboxProps) => {
  const [keyword, setKeyword] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const freeInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number | undefined>();
  const [open, setOpen] = useState(false);
  const [selectedValues, setSelectedValues] = useState<ComboboxOption[]>(initialValue || []);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [invalidFlash, setInvalidFlash] = useState(false);

  useEffect(() => {
    setSelectedValues(initialValue || []);
  }, [initialValue]);

  useLayoutEffect(() => {
    if (containerRef.current) {
      const updateWidth = () => setContainerWidth(containerRef.current!.offsetWidth);
      updateWidth();
      window.addEventListener("resize", updateWidth);
      return () => window.removeEventListener("resize", updateWidth);
    }
  }, []);

  // Focus the search input once the popover opens.
  useEffect(() => {
    if (open) {
      setHighlightedIndex(-1);
      setTimeout(() => searchRef.current?.focus(), 0);
    } else {
      setKeyword("");
    }
  }, [open]);

  const isMaxReached = useCallback((values: ComboboxOption[]) => !!maxSelections && values.length >= maxSelections, [maxSelections]);

  const isDuplicate = useCallback((values: ComboboxOption[], label: string) => {
    const normalized = label.trim().toLowerCase();
    return values.some((v) => v.label.toLowerCase() === normalized);
  }, []);

  const commitValues = useCallback(
    (newValues: ComboboxOption[]) => {
      setSelectedValues(newValues);
      onChange(newValues);
    },
    [onChange],
  );

  const handleSearch = (val: string) => {
    setKeyword(val);
    setHighlightedIndex(-1);
    if (onSearch) {
      onSearch(val);
    }
  };

  const handleSelect = (option: ComboboxOption) => {
    const isAlreadySelected = selectedValues.some((v) => v.value === option.value);
    let newValues: ComboboxOption[];

    if (isAlreadySelected) {
      newValues = selectedValues.filter((v) => v.value !== option.value);
    } else {
      if (isMaxReached(selectedValues)) return;
      newValues = [...selectedValues, option];
    }

    commitValues(newValues);
    setKeyword("");
    setHighlightedIndex(-1);
    searchRef.current?.focus();
  };

  const handleAddCustom = (raw?: string) => {
    const text = (raw ?? keyword).trim();
    if (!text) return;
    if (isDuplicate(selectedValues, text)) {
      setKeyword("");
      return;
    }
    if (isMaxReached(selectedValues)) return;

    const newOption: ComboboxOption = { value: text, label: text };
    commitValues([...selectedValues, newOption]);
    setKeyword("");
    setHighlightedIndex(-1);
  };

  /** freeInput mode: add typed value, with optional validation. */
  const handleAddFreeInput = (raw?: string) => {
    const text = (raw ?? keyword).trim();
    if (!text) return;
    if (validate && !validate(text)) {
      setInvalidFlash(true);
      setTimeout(() => setInvalidFlash(false), 800);
      return;
    }
    if (isDuplicate(selectedValues, text)) {
      setKeyword("");
      return;
    }
    if (isMaxReached(selectedValues)) return;

    commitValues([...selectedValues, { value: text, label: text }]);
    setKeyword("");
  };

  const handleRemoveChip = (event: MouseEvent<HTMLElement>, optionValue: any) => {
    event.stopPropagation();
    commitValues(selectedValues.filter((v) => v.value !== optionValue));
  };

  const handleClear = (event: MouseEvent<HTMLAnchorElement>) => {
    event.stopPropagation();
    setSelectedValues([]);
    setKeyword("");
    onChange([]);
    if (onClear) {
      onClear();
    }
  };

  const filteredOptions = useMemo(
    () =>
      options.filter((item) => {
        if (excludedOptions?.some((it) => it === item.value)) return false;
        if (keyword) {
          return item.label.toLowerCase().includes(keyword.toLowerCase());
        }
        return true;
      }),
    [options, excludedOptions, keyword],
  );

  // Whether the "create from keyword" row is shown above the options.
  const showCreateRow = customableSearch && !!keyword.trim() && !isDuplicate(selectedValues, keyword) && !isMaxReached(selectedValues);

  // Flat navigation list: [createRow?] + filteredOptions — used for keyboard.
  const navigationItems = useMemo(() => {
    const items: Array<{ type: "create" } | { type: "option"; option: ComboboxOption }> = [];
    if (showCreateRow) items.push({ type: "create" });
    filteredOptions.forEach((option) => items.push({ type: "option", option }));
    return items;
  }, [showCreateRow, filteredOptions]);

  // Keep the highlighted row visible while navigating with arrow keys.
  useEffect(() => {
    if (highlightedIndex < 0 || !listRef.current) return;
    const el = listRef.current.querySelector<HTMLElement>(`[data-nav-index="${highlightedIndex}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [highlightedIndex]);

  const activateItem = (index: number) => {
    const item = navigationItems[index];
    if (!item) return;
    if (item.type === "create") {
      handleAddCustom();
    } else {
      handleSelect(item.option);
    }
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setHighlightedIndex((prev) => (navigationItems.length ? (prev + 1) % navigationItems.length : -1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setHighlightedIndex((prev) => (navigationItems.length ? (prev - 1 + navigationItems.length) % navigationItems.length : -1));
        break;
      case "Enter":
        event.preventDefault();
        if (highlightedIndex >= 0) {
          activateItem(highlightedIndex);
        } else if (customableSearch && keyword.trim()) {
          handleAddCustom();
        }
        break;
      case "Backspace":
        // Remove the last chip when the search input is emptied.
        if (!keyword && selectedValues.length > 0) {
          commitValues(selectedValues.slice(0, -1));
        }
        break;
    }
  };

  const handleFreeInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "Enter":
      case "Tab":
        // Add the typed value instead of moving focus away.
        if (keyword.trim()) {
          event.preventDefault();
          handleAddFreeInput();
        }
        break;
      case ",":
        // Comma acts as a separator (common for email-style inputs).
        event.preventDefault();
        handleAddFreeInput();
        break;
      case "Backspace":
        if (!keyword && selectedValues.length > 0) {
          commitValues(selectedValues.slice(0, -1));
        }
        break;
    }
  };

  /** Support pasting multiple values separated by comma / semicolon / newline. */
  const handleFreeInputPaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    const text = event.clipboardData.getData("text");
    if (!text || !text.match(/[,;\n]/)) return;

    event.preventDefault();
    const parts = text
      .split(/[,;\n]/)
      .map((part) => part.trim())
      .filter(Boolean);

    let next = [...selectedValues];
    for (const part of parts) {
      if (validate && !validate(part)) continue;
      if (isDuplicate(next, part)) continue;
      if (isMaxReached(next)) break;
      next = [...next, { value: part, label: part }];
    }
    commitValues(next);
    setKeyword("");
  };

  const isOptionSelected = (optionValue: any) => selectedValues.some((v) => v.value === optionValue);

  const chips = (
    <>
      {selectedValues.map((item) => (
        <Badge key={item.value} variant="gray" shape="pill" className="inline-flex items-center gap-1 py-0.5 pr-1 text-xs">
          <span className="max-w-[120px] truncate">{item.label}</span>
          {!disabled && (
            <span
              onClick={(e) => handleRemoveChip(e, item.value)}
              className="cursor-pointer rounded-full p-0.5 hover:bg-muted-foreground/20"
            >
              <XIcon className="size-3" />
            </span>
          )}
        </Badge>
      ))}
    </>
  );

  const clearButton = clearable && selectedValues.length > 0 && (
    <a className="flex cursor-pointer items-center hover:opacity-70" onClick={handleClear}>
      <XCircleIcon className="size-4 min-w-4 opacity-50 hover:opacity-100" />
    </a>
  );

  // ─── freeInput mode: tag-input style field (no popover) ────────────────────
  if (freeInput) {
    return (
      <div ref={containerRef} className={cn("relative w-full", className)}>
        <div
          onClick={() => !disabled && freeInputRef.current?.focus()}
          className={cn(
            "flex min-h-9 w-full cursor-text flex-wrap items-center gap-1.5 rounded-md border border-input bg-transparent px-3 py-1.5 text-sm shadow-sm transition-colors focus-within:ring-1 focus-within:ring-primary",
            disabled && "cursor-not-allowed bg-muted text-muted-foreground",
            invalidFlash && "border-destructive focus-within:ring-destructive",
            className,
          )}
        >
          {chips}
          <input
            ref={freeInputRef}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={handleFreeInputKeyDown}
            onPaste={handleFreeInputPaste}
            placeholder={selectedValues.length === 0 ? placeholder : ""}
            disabled={disabled}
            className="min-w-[120px] flex-1 bg-transparent py-0.5 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
          />
          {clearButton}
        </div>
      </div>
    );
  }

  // ─── Default popover mode: select from options (± create from keyword) ────
  return (
    <Popover open={open && !disabled} onOpenChange={setOpen}>
      <div ref={containerRef} className={cn("relative w-full", className)}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            disabled={disabled}
            className={cn(
              "flex min-h-9 h-auto w-full cursor-pointer flex-wrap items-center justify-start gap-1.5 px-3 py-1.5 font-normal",
              "hover:bg-transparent hover:text-foreground focus-visible:ring-1 focus-visible:ring-primary disabled:bg-muted disabled:text-muted-foreground",
              className,
            )}
          >
            {selectedValues.length > 0 ? chips : <span className="text-sm font-normal text-muted-foreground">{placeholder}</span>}
            <span className="ml-auto flex items-center gap-1">
              {clearButton}
              <ChevronDown className="size-4 shrink-0 opacity-50" />
            </span>
          </Button>
        </PopoverTrigger>
      </div>

      <PopoverContent
        className="p-0"
        align="start"
        {...(popoverContentProps || {})}
        style={{
          width: containerWidth ? `${containerWidth}px` : "100%",
          ...(popoverContentProps?.style || {}),
        }}
      >
        {searchable && (
          <div className="sticky top-0 z-10 bg-popover p-1">
            <Input
              ref={searchRef}
              value={keyword}
              onChange={(e) => handleSearch(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder={searchPlaceholder || placeholder}
              className="h-9 rounded-md bg-popover px-3 text-sm shadow-none"
            />
          </div>
        )}

        <div ref={listRef} className="max-h-[300px] overflow-y-auto p-1">
          {showCreateRow && (
            <a
              data-nav-index={0}
              onClick={() => handleAddCustom()}
              onMouseEnter={() => setHighlightedIndex(0)}
              className={cn(
                "flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm",
                highlightedIndex === 0 ? "bg-accent text-accent-foreground" : "hover:bg-accent hover:text-accent-foreground",
              )}
            >
              <PlusIcon className="size-4 min-w-4" />
              <span>
                {customableSearchPlaceholder} <strong>&quot;{keyword.trim()}&quot;</strong>
              </span>
            </a>
          )}

          {filteredOptions.length > 0 ? (
            filteredOptions.map((option, index) => {
              const navIndex = index + (showCreateRow ? 1 : 0);
              return (
                <a
                  key={option.value}
                  data-nav-index={navIndex}
                  onClick={() => handleSelect(option)}
                  onMouseEnter={() => setHighlightedIndex(navIndex)}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-sm",
                    highlightedIndex === navIndex ? "bg-accent text-accent-foreground" : "hover:bg-accent hover:text-accent-foreground",
                  )}
                >
                  <span className="flex-1">{option.label}</span>
                  <CheckIcon className={cn("ml-2 size-4 min-w-4", isOptionSelected(option.value) ? "opacity-100" : "opacity-0")} />
                </a>
              );
            })
          ) : !showCreateRow ? (
            <div className="px-4 py-6 text-center text-sm text-muted-foreground">{fallbackText}</div>
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  );
};
