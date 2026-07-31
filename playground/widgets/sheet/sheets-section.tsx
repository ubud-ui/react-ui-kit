import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  FloatingSheet,
  Sheet,
  SheetBody,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components";
import { useState } from "react";
import { toast } from "sonner";
import { Row, Section } from "../../shared/section";
import { CodeSnippet, UsageDocs } from "../../shared/usage-docs";

export const SheetsSection = () => {
  const [isSheetOpen, setIsSheetOpen] = useState<
    "top" | "bottom" | "right" | "left" | "topRounded" | "bottomRounded" | "rightRounded" | "leftRounded" | undefined
  >();
  const [floatingOpen, setFloatingOpen] = useState(false);

  return (
    <Section
      id="sheets"
      title="Sheet & Drawer"
      description="Sheet 4 sisi + varian rounded, FloatingSheet dengan konfirmasi, dan Drawer (vaul)."
    >
      <Row>
        <Button onClick={() => setIsSheetOpen("top")}>Top</Button>
        <Button onClick={() => setIsSheetOpen("bottom")}>Bottom</Button>
        <Button onClick={() => setIsSheetOpen("right")}>Right</Button>
        <Button onClick={() => setIsSheetOpen("left")}>Left</Button>
        <Button variant="outline" onClick={() => setIsSheetOpen("rightRounded")}>
          Right Rounded
        </Button>
        <Button variant="outline" onClick={() => setIsSheetOpen("bottomRounded")}>
          Bottom Rounded
        </Button>
        <Button variant="tertiary" onClick={() => setFloatingOpen(true)}>
          Floating Sheet + Konfirmasi
        </Button>
      </Row>
      <Sheet
        open={!!isSheetOpen}
        onOpenChange={(val) => {
          if (!val) setIsSheetOpen(undefined);
        }}
      >
        <SheetContent side={isSheetOpen} className="sm:!max-w-xl sm:!w-2/4 overflow-y-auto">
          <SheetHeader>
            <SheetTitle asChild>
              <div>Sheet Title</div>
            </SheetTitle>
          </SheetHeader>
          <div className="mt-5 text-sm text-muted-foreground">
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Nemo nesciunt, delectus quo, aperiam at placeat nisi accusantium
            laboriosam adipisci beatae reiciendis.
          </div>
        </SheetContent>
      </Sheet>
      <FloatingSheet open={floatingOpen} onOpenChange={setFloatingOpen} confirmClose contentClassName="sm:max-w-xl">
        {(requestClose) => (
          <>
            <SheetHeader>
              <SheetTitle asChild>
                <div>Form Contoh</div>
              </SheetTitle>
            </SheetHeader>
            <SheetBody className="space-y-4 text-sm text-muted-foreground">
              <p>Tutup lewat overlay, Esc, tombol X, atau tombol Batal — semuanya memunculkan konfirmasi dulu.</p>
              {Array.from({ length: 12 }).map((_, i) => (
                <p key={i}>
                  {i + 1}. Lorem ipsum dolor sit amet consectetur adipisicing elit. Nemo nesciunt, delectus quo, aperiam at placeat nisi
                  accusantium laboriosam adipisci beatae reiciendis.
                </p>
              ))}
            </SheetBody>
            <SheetFooter>
              <Button variant="outline" onClick={requestClose}>
                Batal
              </Button>
              <Button
                onClick={() => {
                  setFloatingOpen(false);
                  toast.success("Data tersimpan");
                }}
              >
                Simpan
              </Button>
            </SheetFooter>
          </>
        )}
      </FloatingSheet>
      <Row>
        <Drawer>
          <DrawerTrigger asChild>
            <Button variant="secondary">Buka Drawer</Button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Judul Drawer</DrawerTitle>
            </DrawerHeader>
            <div className="px-4 text-sm text-muted-foreground">Konten drawer dari bawah layar.</div>
            <DrawerFooter>
              <DrawerClose asChild>
                <Button variant="outline">Tutup</Button>
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </Row>
      <UsageDocs>
        <CodeSnippet
          title="Sheet — panel samping 4 sisi + varian rounded"
          code={`
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@ubud-ui/react-ui-kit";

const [open, setOpen] = useState(false);

<Sheet open={open} onOpenChange={setOpen}>
  {/* side: "top" | "bottom" | "right" | "left"
     + varian rounded: "topRounded" | "bottomRounded" | "rightRounded" | "leftRounded" */}
  <SheetContent side="right" className="sm:!max-w-xl overflow-y-auto">
    {/* SheetHeader punya border bawah full-width bawaan.
       Konten polos (tanpa SheetBody) perlu margin sendiri, mis. mt-5 */}
    <SheetHeader>
      <SheetTitle>Judul Sheet</SheetTitle>
    </SheetHeader>
    <div className="mt-5">Konten sheet di sini.</div>
  </SheetContent>
</Sheet>
`}
        />
        <CodeSnippet
          title="FloatingSheet — sheet melayang dengan konfirmasi sebelum tutup"
          code={`
import { Button, FloatingSheet, SheetBody, SheetFooter, SheetHeader, SheetTitle } from "@ubud-ui/react-ui-kit";

const [open, setOpen] = useState(false);

{/* confirmClose → overlay/Esc/tombol X memunculkan dialog konfirmasi dulu.
   children berupa render-prop: requestClose = minta tutup lewat jalur konfirmasi. */}
<FloatingSheet open={open} onOpenChange={setOpen} confirmClose contentClassName="sm:max-w-xl">
  {(requestClose) => (
    <>
      <SheetHeader>
        <SheetTitle>Form Contoh</SheetTitle>
      </SheetHeader>
      <SheetBody>{/* konten panjang → scroll di body (py-5 bawaan, scroll mepet border) */}</SheetBody>
      <SheetFooter>
        <Button variant="outline" onClick={requestClose}>Batal</Button>
        <Button onClick={() => setOpen(false)}>Simpan</Button>
      </SheetFooter>
    </>
  )}
</FloatingSheet>
`}
        />
        <CodeSnippet
          title="Drawer — panel bawah bergaya mobile (vaul)"
          code={`
import {
  Button, Drawer, DrawerClose, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger,
} from "@ubud-ui/react-ui-kit";

<Drawer>
  <DrawerTrigger asChild>
    <Button variant="secondary">Buka Drawer</Button>
  </DrawerTrigger>
  <DrawerContent>
    <DrawerHeader>
      <DrawerTitle>Judul Drawer</DrawerTitle>
    </DrawerHeader>
    <div className="px-4">Konten drawer dari bawah layar.</div>
    <DrawerFooter>
      <DrawerClose asChild>
        <Button variant="outline">Tutup</Button>
      </DrawerClose>
    </DrawerFooter>
  </DrawerContent>
</Drawer>
`}
        />
      </UsageDocs>
    </Section>
  );
};
