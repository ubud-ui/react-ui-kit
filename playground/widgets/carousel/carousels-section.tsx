import { Carousel, CarouselContent, CarouselItem } from "@/components";
import { Section } from "../../shared/section";
import { CodeSnippet, UsageDocs } from "../../shared/usage-docs";

export const CarouselsSection = () => (
  <Section id="carousels" title="Carousel">
    <Carousel opts={{ align: "center", loop: true, containScroll: false }} plugins={[]}>
      <CarouselContent>
        {[1, 2, 3, 4, 5].map((banner, index) => (
          <CarouselItem key={banner + "-" + index} className="basis-1/3">
            <div className="bg-gray-100 rounded-xl h-24 flex items-center justify-center text-lg font-semibold">{index + 1}</div>
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
    <UsageDocs>
      <CodeSnippet
        code={`
import { Carousel, CarouselContent, CarouselItem } from "@ubud-ui/react-ui-kit";

// opts diteruskan ke embla-carousel; basis-1/3 = 3 slide terlihat sekaligus
<Carousel opts={{ align: "center", loop: true }}>
  <CarouselContent>
    {banners.map((banner) => (
      <CarouselItem key={banner.id} className="basis-1/3">
        <img src={banner.imageUrl} alt={banner.title} className="rounded-xl" />
      </CarouselItem>
    ))}
  </CarouselContent>
</Carousel>
`}
      />
    </UsageDocs>
  </Section>
);
