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

export const SearchInput = (props: SearchInputProps) => {
  const [inputValue, setInputValue] = useState<string | undefined>("");

  const handleSearch = () => {
    if (props.onSearch) {
      props.onSearch(inputValue || "");
    }
  };

  useEffect(() => {
    setInputValue(props.value as string);
  }, [setInputValue, props.value]);

  useEffect(() => {
    const handler = setTimeout(() => {
      handleSearch();
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [inputValue, props.value]);

  const handleChange = (event: any) => {
    setInputValue(event.target.value);
  };

  const handleBlur = () => {
    if (props.onBlur) {
      props.onBlur();
    }
  };

  const handleFocus = () => {
    if (props.onFocus) {
      props.onFocus();
    }
  };

  return (
    <div className={cn("inline-flex w-full relative", props.className)}>
      {props.appendChild ? props.appendChild : null}

      <Input
        className={cn(
          "rounded-tr-none rounded-br-none z-10 flex-1 " + (props.appendChild && " rounded-tl-none rounded-bl-none"),
          props.className,
          props.inputClassName,
        )}
        placeholder={props.placeholder}
        value={inputValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
      />
      <Button
        onClick={handleSearch}
        variant="outline"
        size="icon"
        className={cn("border-l-0 rounded-tl-none rounded-bl-none border-input", props.buttonClassName)}
      >
        <MagnifyingGlassIcon className="size-5" />
      </Button>
    </div>
  );
};
