import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Button } from "@/components";
import { ClipboardDocumentIcon } from "@heroicons/react/24/outline";
import { PropsWithChildren } from "react";
import { toast } from "sonner";

/**
 * Dokumentasi pemakaian yang bisa dilipat — dipakai di setiap widget section
 * supaya demo tetap ringkas: docs & snippet baru terlihat saat dibuka.
 */
export const UsageDocs = ({ title = "Dokumentasi & cara pakai", children }: PropsWithChildren<{ title?: string }>) => (
  <Accordion type="single" collapsible className="rounded-xl border bg-background px-4">
    <AccordionItem value="docs" className="border-b-0">
      <AccordionTrigger className="text-sm font-semibold">{title}</AccordionTrigger>
      <AccordionContent className="flex flex-col gap-3">{children}</AccordionContent>
    </AccordionItem>
  </Accordion>
);

/**
 * Snippet kode siap salin — tunjukkan import + contoh pemakaian komponen
 * agar developer lain tinggal copy-paste dari playground.
 */
export const CodeSnippet = ({ title = "Contoh pemakaian", code }: { title?: string; code: string }) => {
  const trimmed = code.trim();

  const copy = async () => {
    await navigator.clipboard.writeText(trimmed);
    toast.success("Snippet disalin ke clipboard");
  };

  return (
    <div className="overflow-hidden rounded-lg border">
      <div className="flex items-center justify-between border-b bg-muted/50 py-1 pl-3 pr-1">
        <span className="text-xs font-medium text-muted-foreground">{title}</span>
        <Button variant="ghost" size="sm" className="h-7 gap-1 px-2 text-xs" onClick={copy}>
          <ClipboardDocumentIcon className="size-3.5" />
          Salin
        </Button>
      </div>
      <pre className="overflow-x-auto bg-muted/30 p-3 text-xs leading-relaxed">
        <code>{trimmed}</code>
      </pre>
    </div>
  );
};
