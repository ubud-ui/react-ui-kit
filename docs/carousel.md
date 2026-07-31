# Carousel

Carousel based on [embla-carousel](https://www.embla-carousel.com/) for banners, galleries, or sliding card lists.

## Import

```tsx
import { Carousel, CarouselContent, CarouselItem } from "@ubud-ui/react-ui-kit";
```

## Usage example

`opts` is forwarded straight to embla-carousel. Slide width is controlled with `basis-*` classes on `CarouselItem` — `basis-1/3` means 3 slides are visible at once:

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

## Notes

- Commonly used embla options: `align` (`start`/`center`/`end`), `loop`, `containScroll`.
- The `plugins` prop is available for embla plugins (e.g. autoplay from `embla-carousel-autoplay`).
- For responsive layouts, combine basis values: `className="basis-full sm:basis-1/2 lg:basis-1/3"`.
