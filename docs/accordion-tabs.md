# Accordion & Tabs

Collapsible stacked content (Accordion) and parallel content navigation (Tabs).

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

- `type="single"` + `collapsible` → only one item open at a time, and all can be closed.
- `type="multiple"` → several items can be open simultaneously.

```tsx
<Accordion type="single" collapsible className="w-full">
  <AccordionItem value="item-1">
    <AccordionTrigger>First question?</AccordionTrigger>
    <AccordionContent>The answer goes here.</AccordionContent>
  </AccordionItem>
  <AccordionItem value="item-2">
    <AccordionTrigger>Second question?</AccordionTrigger>
    <AccordionContent>The second answer.</AccordionContent>
  </AccordionItem>
</Accordion>
```

## Tabs

```tsx
<Tabs defaultValue="summary">
  <TabsList>
    <TabsTrigger value="summary">Summary</TabsTrigger>
    <TabsTrigger value="detail">Detail</TabsTrigger>
  </TabsList>
  <TabsContent value="summary">Summary content</TabsContent>
  <TabsContent value="detail">Detail content</TabsContent>
</Tabs>
```

Use `value` + `onValueChange` (instead of `defaultValue`) when the tabs need to be controlled from the outside, e.g. kept in sync with a query param.
