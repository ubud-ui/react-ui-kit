import { Button, Input } from "@/components/shadcn";
import { useEffect, useState } from "react";
import { cn } from "@/libs/utils";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";

type SearchInputProps = React.ComponentProps<"input"> & {
  onSearch?: (keyword: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  appendChild?: React.ReactNode;
  inputClassName?: string;
  buttonClassName?: string;
};

export const SearchInput = ({ onSearch, appendChild, inputClassName, buttonClassName, className, ...inputProps }: SearchInputProps) => {
  const [inputValue, setInputValue] = useState<string | undefined>("");

  const handleSearch = () => {
    if (onSearch) {
      onSearch(inputValue || "");
    }
  };

  useEffect(() => {
    setInputValue(inputProps.value as string);
  }, [setInputValue, inputProps.value]);

  useEffect(() => {
    const handler = setTimeout(() => {
      handleSearch();
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [inputValue, inputProps.value]);

  const handleChange = (event: any) => {
    setInputValue(event.target.value);
  };

  const handleBlur = () => {
    if (inputProps.onBlur) {
      inputProps.onBlur();
    }
  };

  const handleFocus = () => {
    if (inputProps.onFocus) {
      inputProps.onFocus();
    }
  };

  return (
    <div className={cn("inline-flex w-full relative", className)}>
      {appendChild ? appendChild : null}

      <Input
        {...inputProps}
        className={cn(
          "rounded-tr-none rounded-br-none z-10 flex-1 " + (appendChild && " rounded-tl-none rounded-bl-none"),
          className,
          inputClassName,
        )}
        value={inputValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
      />
      <Button
        onClick={handleSearch}
        variant="outline"
        size="icon"
        className={cn("border-l-0 rounded-tl-none rounded-bl-none border-input", buttonClassName)}
      >
        <MagnifyingGlassIcon className="size-5" />
      </Button>
    </div>
  );
};
