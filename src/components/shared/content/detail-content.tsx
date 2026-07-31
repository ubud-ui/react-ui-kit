import { DocumentDuplicateIcon } from "@heroicons/react/24/outline";
import { handleCopyClipboard } from "@/libs";
import { Button, Label } from "@/components/shadcn";
import { PropsWithChildren } from "react";

type DetailContentProps = {
  label: string;
  clipboard?: string;
} & PropsWithChildren;

export const DetailContent = ({ label, clipboard, children }: DetailContentProps) => {
  return (
    <>
      <div className="flex items-center gap-1">
        <Label className="text-muted-foreground text-base">{label}</Label>
        {clipboard && (
          <Button className="p-0 m-0 w-5 h-5" size="icon" variant="ghost" onClick={() => handleCopyClipboard(clipboard)}>
            <DocumentDuplicateIcon className="size-4" />
          </Button>
        )}
      </div>
      <div className="mt-1">{children}</div>
    </>
  );
};
