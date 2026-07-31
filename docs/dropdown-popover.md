# DropdownMenu, Popover & HoverCard

Konten melayang yang menempel pada trigger: menu/panel via klik (DropdownMenu, Popover) dan preview via hover (HoverCard).

## Import

```tsx
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuTrigger,
  HoverCard, HoverCardContent, HoverCardTrigger,
  Popover, PopoverContent, PopoverTrigger,
} from "@ubud-ui/react-ui-kit";
```

## DropdownMenu

Konten bebas — contoh umum: panel filter berisi Accordion + DateRangePicker. `open`/`onOpenChange` opsional; pakai controlled bila perlu menutup manual (mis. setelah klik "Terapkan"):

```tsx
const [open, setOpen] = useState(false);

<DropdownMenu open={open} onOpenChange={setOpen}>
  <DropdownMenuTrigger asChild>
    <Button variant="outline">Filter</Button>
  </DropdownMenuTrigger>
  {/* p-0 bila kontennya bukan menu item biasa (form/accordion/dll) */}
  <DropdownMenuContent className="w-[300px] p-0" align="start">
    {/* konten bebas: Accordion, DateRangePicker, checkbox filter, dll. */}
  </DropdownMenuContent>
</DropdownMenu>
```

## Popover

Dibuka via klik — untuk form kecil, filter, atau info singkat yang interaktif:

```tsx
<Popover>
  <PopoverTrigger asChild>
    <Button variant="outline">Popover</Button>
  </PopoverTrigger>
  <PopoverContent>Konten popover bebas — form, filter, atau info singkat.</PopoverContent>
</Popover>
```

## HoverCard

Muncul saat hover — untuk preview info (profil, ringkasan entitas):

```tsx
<HoverCard>
  <HoverCardTrigger asChild>
    <Button variant="link">@ubud-ui</Button>
  </HoverCardTrigger>
  <HoverCardContent>Info tambahan saat hover.</HoverCardContent>
</HoverCard>
```

## Kapan pakai yang mana

- **DropdownMenu**: daftar aksi/menu, atau panel filter yang menempel tombol.
- **Popover**: konten interaktif kecil yang bukan menu.
- **HoverCard**: preview read-only saat hover (tidak bisa diandalkan di layar sentuh).
- Teks penjelas 1 kalimat non-interaktif → [Tooltip](./avatar-tooltip.md).
