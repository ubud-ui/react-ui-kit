import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  DateRangePicker,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components";
import { FunnelIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import { Row, Section } from "../../shared/section";
import { CodeSnippet, UsageDocs } from "../../shared/usage-docs";

export const DropdownsSection = () => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedRange, setSelectedRange] = useState<any>();

  return (
    <Section id="dropdowns" title="Dropdown, Popover & HoverCard">
      <Row>
        <DropdownMenu open={isFilterOpen} onOpenChange={setIsFilterOpen}>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              Filter
              <FunnelIcon className="size-5 ml-1" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-[80vw] sm:w-[300px] p-0" align="start">
            <Accordion type="multiple" className="w-full">
              <AccordionItem value="filter-range" className="px-4">
                <AccordionTrigger>Rentang Tanggal</AccordionTrigger>
                <AccordionContent>
                  <DateRangePicker
                    value={{ from: selectedRange?.from, to: selectedRange?.to }}
                    display="default"
                    onSelect={(value) => {
                      if (!value.from || !value.to) return;
                      setSelectedRange(value);
                    }}
                    onReset={() => setSelectedRange(undefined)}
                  />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </DropdownMenuContent>
        </DropdownMenu>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">Popover</Button>
          </PopoverTrigger>
          <PopoverContent className="text-sm">Konten popover bebas — form, filter, atau info singkat.</PopoverContent>
        </Popover>
        <HoverCard>
          <HoverCardTrigger asChild>
            <Button variant="link">@ubud-ui</Button>
          </HoverCardTrigger>
          <HoverCardContent className="text-sm">react-ui-kit — component library berbasis Radix + Tailwind.</HoverCardContent>
        </HoverCard>
      </Row>
      <UsageDocs>
        <CodeSnippet
          title="DropdownMenu — konten bebas (contoh: panel filter)"
          code={`
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@ubud-ui/react-ui-kit";

const [open, setOpen] = useState(false);

{/* open/onOpenChange opsional — pakai controlled kalau perlu menutup manual
   (mis. setelah user klik "Terapkan" di dalam panel filter). */}
<DropdownMenu open={open} onOpenChange={setOpen}>
  <DropdownMenuTrigger asChild>
    <Button variant="outline">Filter</Button>
  </DropdownMenuTrigger>
  {/* p-0 kalau kontennya bukan menu item biasa (form/accordion/dll) */}
  <DropdownMenuContent className="w-[300px] p-0" align="start">
    {/* konten bebas: Accordion, DateRangePicker, checkbox filter, dll. */}
  </DropdownMenuContent>
</DropdownMenu>
`}
        />
        <CodeSnippet
          title="Popover & HoverCard"
          code={`
import {
  Button, HoverCard, HoverCardContent, HoverCardTrigger, Popover, PopoverContent, PopoverTrigger,
} from "@ubud-ui/react-ui-kit";

{/* Popover: dibuka via klik */}
<Popover>
  <PopoverTrigger asChild>
    <Button variant="outline">Popover</Button>
  </PopoverTrigger>
  <PopoverContent>Konten popover bebas — form, filter, atau info singkat.</PopoverContent>
</Popover>

{/* HoverCard: muncul saat hover (preview info) */}
<HoverCard>
  <HoverCardTrigger asChild>
    <Button variant="link">@ubud-ui</Button>
  </HoverCardTrigger>
  <HoverCardContent>Info tambahan saat hover.</HoverCardContent>
</HoverCard>
`}
        />
      </UsageDocs>
    </Section>
  );
};
