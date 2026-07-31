# Accordion & Tabs

Konten bertingkat yang bisa dibuka-tutup (Accordion) dan navigasi konten paralel (Tabs).

## Import

```tsx
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@ubud-ui/react-ui-kit";
```

## Accordion

- `type="single"` + `collapsible` → hanya satu item terbuka, dan bisa ditutup semua.
- `type="multiple"` → beberapa item bisa terbuka bersamaan.

```tsx
<Accordion type="single" collapsible className="w-full">
  <AccordionItem value="item-1">
    <AccordionTrigger>Pertanyaan pertama?</AccordionTrigger>
    <AccordionContent>Jawabannya di sini.</AccordionContent>
  </AccordionItem>
  <AccordionItem value="item-2">
    <AccordionTrigger>Pertanyaan kedua?</AccordionTrigger>
    <AccordionContent>Jawaban kedua.</AccordionContent>
  </AccordionItem>
</Accordion>
```

## Tabs

```tsx
<Tabs defaultValue="summary">
  <TabsList>
    <TabsTrigger value="summary">Ringkasan</TabsTrigger>
    <TabsTrigger value="detail">Detail</TabsTrigger>
  </TabsList>
  <TabsContent value="summary">Konten ringkasan</TabsContent>
  <TabsContent value="detail">Konten detail</TabsContent>
</Tabs>
```

Gunakan `value` + `onValueChange` (menggantikan `defaultValue`) bila tab perlu dikontrol dari luar, mis. sinkron dengan query param.
