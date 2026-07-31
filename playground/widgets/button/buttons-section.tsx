import { Button } from "@/components";
import { toast } from "sonner";
import { Row, Section } from "../../shared/section";
import { CodeSnippet, UsageDocs } from "../../shared/usage-docs";

export const ButtonsSection = () => (
  <Section id="buttons" title="Button" description="Semua varian & ukuran tombol.">
    <Row>
      <Button variant="default">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="tertiary">Tertiary</Button>
      <Button variant="success">Success</Button>
      <Button variant="warning">Warning</Button>
      <Button variant="danger">Danger</Button>
      <Button variant="destructive">Destructive</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="link">Link</Button>
    </Row>
    <Row>
      <Button size="sm">Small</Button>
      <Button size="default">Default</Button>
      <Button size="lg">Large</Button>
      <Button disabled>Disabled</Button>
    </Row>
    <p className="text-sm text-muted-foreground">
      Contoh size none: dengan menyetujui, Anda menerima{" "}
      <Button variant="link" size="none" onClick={() => toast.info("Link inline diklik")}>
        syarat & ketentuan
      </Button>{" "}
      yang berlaku — tombol menyatu dengan alur teks tanpa jarak.
    </p>
    <UsageDocs>
      <CodeSnippet
        code={`
import { Button } from "@ubud-ui/react-ui-kit";

// variant: default | secondary | tertiary | success | warning | danger |
//          destructive | outline | ghost | link
// size:    sm | default | lg | icon | none (menyatu dengan teks, untuk link inline)
<Button variant="default" size="default" onClick={handleSave}>
  Simpan
</Button>

<Button variant="outline" size="sm" disabled={isPending}>
  Batal
</Button>

// Link inline di tengah kalimat — size "none" menghilangkan padding/height
<p>
  Dengan menyetujui, Anda menerima{" "}
  <Button variant="link" size="none" onClick={openTerms}>syarat & ketentuan</Button>.
</p>
`}
      />
    </UsageDocs>
  </Section>
);
