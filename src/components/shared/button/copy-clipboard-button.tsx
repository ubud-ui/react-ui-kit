import { DocumentDuplicateIcon } from "@heroicons/react/24/outline";
import { handleCopyClipboard } from "@/libs/utils";
import { Button, Tooltip, TooltipContent, TooltipTrigger } from "@/components/shadcn";

export const CopyClipboardButton = ({ clipboard, label, size = "sm" }: { clipboard: string; label?: string; size?: "sm" | "md" }) => {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button className="p-0 m-0 w-5 h-5" size="icon" variant="ghost" onClick={() => handleCopyClipboard(clipboard)}>
          <DocumentDuplicateIcon className={size === "sm" ? "size-4" : "size-6"} />
        </Button>
      </TooltipTrigger>
      <TooltipContent className="w-[180px]">
        <h2 className="font-bold">{label || "Salin ke clipboard"}</h2>
        <p className="mt-1">{clipboard}</p>
      </TooltipContent>
    </Tooltip>
  );
};
