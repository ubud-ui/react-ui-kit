import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Tabs, TabsContent, TabsList, TabsTrigger } from "@/components";
import { Section } from "../../shared/section";
import { CodeSnippet, UsageDocs } from "../../shared/usage-docs";

export const AccordionsSection = () => (
  <Section id="accordions" title="Accordion & Tabs">
    <Accordion type="single" collapsible className="w-full">
      <AccordionItem value="item-1">
        <AccordionTrigger>Apa itu react-ui-kit?</AccordionTrigger>
        <AccordionContent>Library komponen React reusable berbasis Radix UI + TailwindCSS.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>Apakah support dark mode?</AccordionTrigger>
        <AccordionContent>Ya, semua token warna otomatis beradaptasi via class `dark` di html.</AccordionContent>
      </AccordionItem>
    </Accordion>
    <Tabs defaultValue="tab1">
      <TabsList>
        <TabsTrigger value="tab1">Ringkasan</TabsTrigger>
        <TabsTrigger value="tab2">Detail</TabsTrigger>
      </TabsList>
      <TabsContent value="tab1" className="text-sm text-muted-foreground">
        Konten tab ringkasan.
      </TabsContent>
      <TabsContent value="tab2" className="text-sm text-muted-foreground">
        Konten tab detail.
      </TabsContent>
    </Tabs>
    <UsageDocs>
      <CodeSnippet
        title="Accordion"
        code={`
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@ubud-ui/react-ui-kit";

// type="single" + collapsible → hanya satu terbuka, bisa ditutup semua
// type="multiple" → beberapa item bisa terbuka bersamaan
<Accordion type="single" collapsible className="w-full">
  <AccordionItem value="item-1">
    <AccordionTrigger>Pertanyaan pertama?</AccordionTrigger>
    <AccordionContent>Jawabannya di sini.</AccordionContent>
  </AccordionItem>
</Accordion>
`}
      />
      <CodeSnippet
        title="Tabs"
        code={`
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@ubud-ui/react-ui-kit";

<Tabs defaultValue="summary">
  <TabsList>
    <TabsTrigger value="summary">Ringkasan</TabsTrigger>
    <TabsTrigger value="detail">Detail</TabsTrigger>
  </TabsList>
  <TabsContent value="summary">Konten ringkasan</TabsContent>
  <TabsContent value="detail">Konten detail</TabsContent>
</Tabs>
`}
      />
    </UsageDocs>
  </Section>
);
