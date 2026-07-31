# Carousel

Carousel berbasis [embla-carousel](https://www.embla-carousel.com/) untuk banner, galeri, atau daftar kartu geser.

## Import

```tsx
import { Carousel, CarouselContent, CarouselItem } from "@ubud-ui/react-ui-kit";
```

## Contoh pemakaian

`opts` diteruskan langsung ke embla-carousel. Lebar slide diatur via class `basis-*` pada `CarouselItem` — `basis-1/3` berarti 3 slide terlihat sekaligus:

```tsx
<Carousel opts={{ align: "center", loop: true }}>
  <CarouselContent>
    {banners.map((banner) => (
      <CarouselItem key={banner.id} className="basis-1/3">
        <img src={banner.imageUrl} alt={banner.title} className="rounded-xl" />
      </CarouselItem>
    ))}
  </CarouselContent>
</Carousel>
```

## Catatan

- Opsi embla yang umum dipakai: `align` (`start`/`center`/`end`), `loop`, `containScroll`.
- Prop `plugins` tersedia untuk plugin embla (mis. autoplay dari `embla-carousel-autoplay`).
- Untuk responsif, kombinasikan basis: `className="basis-full sm:basis-1/2 lg:basis-1/3"`.
