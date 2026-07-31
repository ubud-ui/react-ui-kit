import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";

import { cn } from "@/libs/utils";

const Slider = React.forwardRef<React.ElementRef<typeof SliderPrimitive.Root>, React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>>(
  ({ className, ...props }, ref) => {
    // Jumlah thumb mengikuti value/defaultValue (controlled maupun uncontrolled).
    const values = props.value ?? props.defaultValue;
    const thumbCount = Array.isArray(values) ? values.length : 1;

    return (
      <SliderPrimitive.Root
        ref={ref}
        className={cn("relative flex w-full touch-none select-none items-center py-2 data-[disabled]:opacity-50", className)}
        {...props}
      >
        <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-gray-200">
          <SliderPrimitive.Range className="absolute h-full bg-primary" />
        </SliderPrimitive.Track>
        {Array.from({ length: thumbCount }).map((_, index) => (
          <SliderPrimitive.Thumb
            key={index}
            className="block size-4 shrink-0 cursor-grab rounded-full border-2 border-primary bg-background shadow transition-shadow hover:ring-4 hover:ring-primary-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-100 active:cursor-grabbing data-[disabled]:pointer-events-none"
          />
        ))}
      </SliderPrimitive.Root>
    );
  },
);
Slider.displayName = SliderPrimitive.Root.displayName;

export { Slider };
