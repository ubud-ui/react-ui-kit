import { Alert, AlertDescription, AlertTitle, Badge } from "@/components";
import { toast } from "sonner";
import { Row, Section } from "../../shared/section";
import { CodeSnippet, UsageDocs } from "../../shared/usage-docs";

export const BadgesSection = () => (
  <Section id="badges" title="Badge & Alert">
    <Row>
      <Badge>Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="tertiary">Tertiary</Badge>
      <Badge variant="destructive">Destructive</Badge>
      <Badge variant="outline">Outline</Badge>
    </Row>
    <Row>
      <Badge variant="info">Info</Badge>
      <Badge variant="success">3 lowongan</Badge>
      <Badge variant="warning">Belum ada</Badge>
      <Badge variant="danger">Ditolak</Badge>
      <Badge variant="orange">Menunggu</Badge>
      <Badge variant="purple">Draft</Badge>
      <Badge variant="gray">Nonaktif</Badge>
      <Badge variant="success" shape="default">
        Non-pill
      </Badge>
    </Row>
    <Alert>
      <AlertTitle>Informasi</AlertTitle>
      <AlertDescription>Ini contoh alert default dari ui-kit.</AlertDescription>
    </Alert>
    <Alert variant="info" title="Informasi" description="Contoh alert info dengan shortcut props title & description." />
    <Alert variant="success" title="Berhasil" description="Data berhasil disimpan ke server." />
    <Alert variant="warning" title="Perhatian" description="Kuota hampir habis, segera lakukan perpanjangan." />
    <Alert
      variant="danger"
      title="Gagal"
      description="Terjadi kesalahan saat menyimpan data."
      onClose={() => toast.info("Alert ditutup")}
    />
    <UsageDocs>
      <CodeSnippet
        title="Badge"
        code={`
import { Badge } from "@ubud-ui/react-ui-kit";

// variant: default | secondary | tertiary | destructive | outline |
//          info | success | warning | danger | orange | purple | gray
// shape:   pill (default) | default (sudut membulat biasa)
<Badge variant="success">3 lowongan</Badge>
<Badge variant="warning" shape="default">Menunggu</Badge>
`}
      />
      <CodeSnippet
        title="Alert"
        code={`
import { Alert, AlertDescription, AlertTitle } from "@ubud-ui/react-ui-kit";

// Cara singkat — pakai shortcut props title & description:
<Alert variant="success" title="Berhasil" description="Data berhasil disimpan." />

// variant: default | info | success | warning | danger
// onClose opsional → menampilkan tombol tutup
<Alert variant="danger" title="Gagal" description="Terjadi kesalahan." onClose={handleClose} />

// Cara komposisi — kontrol penuh atas isinya:
<Alert>
  <AlertTitle>Informasi</AlertTitle>
  <AlertDescription>Konten bebas di sini.</AlertDescription>
</Alert>
`}
      />
    </UsageDocs>
  </Section>
);
