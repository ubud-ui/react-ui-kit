import { Progress, Skeleton, SkeletonLoader, Spinner } from "@/components";
import { Row, Section } from "../../shared/section";
import { CodeSnippet, UsageDocs } from "../../shared/usage-docs";

export const FeedbackSection = () => (
  <Section id="feedback" title="Progress, Skeleton & Spinner">
    <Progress value={66} />
    <Row>
      <Skeleton className="h-10 w-10 rounded-full" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-4 w-32" />
      </div>
    </Row>
    <div className="grid gap-6 md:grid-cols-2">
      <SkeletonLoader variant="profile" count={2} />
      <SkeletonLoader variant="text" count={4} />
      <SkeletonLoader variant="table" count={3} />
      <SkeletonLoader variant="form" count={2} />
    </div>
    <SkeletonLoader variant="card" count={2} />
    <Row>
      <Spinner fullPage={false} size="sm" />
      <Spinner fullPage={false} />
      <Spinner fullPage={false} size="lg" />
      <Spinner fullPage={false} size="xl" />
      <Spinner fullPage={false} label="Memuat data..." />
    </Row>
    <UsageDocs>
      <CodeSnippet
        code={`
import { Progress, Skeleton, SkeletonLoader, Spinner } from "@ubud-ui/react-ui-kit";

// Progress bar 0-100
<Progress value={66} />

// Skeleton bebas bentuk — atur ukuran via className
<Skeleton className="h-4 w-48" />

// SkeletonLoader preset siap pakai
// variant: profile | text | table | form | card — count = jumlah baris/kartu
<SkeletonLoader variant="table" count={3} />

// Spinner — fullPage default true (overlay 1 layar penuh)
{isLoading && <Spinner label="Memuat data..." />}
<Spinner fullPage={false} size="sm" />   // inline; size: sm | default | lg | xl
`}
      />
    </UsageDocs>
  </Section>
);
