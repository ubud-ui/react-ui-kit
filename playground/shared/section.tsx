import { Card, CardContent, CardHeader, CardTitle } from "@/components";
import { PropsWithChildren, ReactNode } from "react";

// Wrapper section: anchor target menu sidebar + card judul demo
export const Section = ({ id, title, description, children }: PropsWithChildren<{ id: string; title: string; description?: string }>) => (
  <section id={id} className="scroll-mt-20">
    <Card className="shadow-none">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg">{title}</CardTitle>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">{children}</CardContent>
    </Card>
  </section>
);

export const Row = ({ children }: { children: ReactNode }) => <div className="flex flex-wrap items-center gap-2">{children}</div>;
