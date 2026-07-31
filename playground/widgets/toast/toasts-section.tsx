import { Button } from "@/components";
import { toast } from "sonner";
import { Row, Section } from "../../shared/section";
import { CodeSnippet, UsageDocs } from "../../shared/usage-docs";

export const ToastsSection = () => (
  <Section id="toasts" title="Toast (Sonner)" description="Toaster sudah dimount di root playground.">
    <Row>
      <Button variant="outline" onClick={() => toast.success("Berhasil!", { description: "Data tersimpan." })}>
        Toast Success
      </Button>
      <Button variant="outline" onClick={() => toast.error("Gagal!", { description: "Terjadi kesalahan server." })}>
        Toast Error
      </Button>
      <Button variant="outline" onClick={() => toast.warning("Perhatian", { description: "Sesi hampir berakhir." })}>
        Toast Warning
      </Button>
      <Button variant="outline" onClick={() => toast.info("Info", { description: "Contoh toast informasi." })}>
        Toast Info
      </Button>
    </Row>
    <UsageDocs>
      <CodeSnippet
        code={`
// 1. Mount Toaster SEKALI di root aplikasi (Toaster ui-kit sudah membawa
//    styling & ikon success/error/warning/info yang konsisten).
import { Toaster } from "@ubud-ui/react-ui-kit";

const App = () => (
  <>
    <MyRoutes />
    <Toaster />
  </>
);

// 2. Panggil toast dari mana saja — import langsung dari "sonner".
import { toast } from "sonner";

toast.success("Berhasil!", { description: "Data tersimpan." });
toast.error("Gagal!", { description: "Terjadi kesalahan server." });
toast.warning("Perhatian", { description: "Sesi hampir berakhir." });
toast.info("Info", { description: "Contoh toast informasi." });
`}
      />
    </UsageDocs>
  </Section>
);
