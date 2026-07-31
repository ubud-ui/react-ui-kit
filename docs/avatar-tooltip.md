# Avatar & Tooltip

Foto profil dengan fallback inisial, dan tooltip penjelas singkat.

## Import

```tsx
import { Avatar, AvatarFallback, AvatarImage, Tooltip, TooltipContent, TooltipTrigger } from "@ubud-ui/react-ui-kit";
```

## Avatar

`AvatarFallback` tampil otomatis saat gambar gagal dimuat atau tidak ada:

```tsx
<Avatar>
  <AvatarImage src={user.photoUrl} alt={user.name} />
  <AvatarFallback>{user.initials}</AvatarFallback>
</Avatar>

// Tanpa gambar — fallback berwarna
<Avatar>
  <AvatarFallback className="bg-primary-100 text-primary-700">MR</AvatarFallback>
</Avatar>
```

## Tooltip

`asChild` membuat trigger menempel langsung ke elemen anak tanpa wrapper tambahan:

```tsx
<Tooltip>
  <TooltipTrigger asChild>
    <Button variant="outline">Hover saya</Button>
  </TooltipTrigger>
  <TooltipContent>Penjelasan singkat aksi ini</TooltipContent>
</Tooltip>
```

### Variant

Default tooltip monokrom mengikuti theme (hitam di light mode, putih di dark mode). Gunakan `variant` bila perlu tampilan lain:

| Variant   | Tampilan                                                 |
| --------- | -------------------------------------------------------- |
| `default` | Monokrom — `bg-foreground text-background` (theme-aware) |
| `primary` | Warna primary theme                                      |
| `outline` | Latar popover dengan border + shadow                     |

```tsx
<TooltipContent variant="primary">Aksi utama</TooltipContent>
<TooltipContent variant="outline">Info netral</TooltipContent>
```

## Catatan

- `TooltipContent` menerima `side` (`top`/`right`/`bottom`/`left`) dan `sideOffset` untuk mengatur posisi.
- Tooltip hanya untuk penjelasan singkat — konten interaktif gunakan [Popover](./dropdown-popover.md).
