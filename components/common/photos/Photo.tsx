"use client";

import { cn } from "@/lib/utils";
import { useState } from "react";
import { InView } from "react-intersection-observer";
import { MasonryImage } from "./MasonryLayout";

type PhotoProps = {
  image: MasonryImage;
  priority?: boolean;
  /** Whether the text overlay should be light or dark. */
  light?: boolean;
};

export default function Photo({
  image,
  priority = false,
  light = true,
}: PhotoProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <InView rootMargin="35%" threshold={0.1} fallbackInView>
      {({ inView, ref }) => (
        <div
          ref={ref}
          className={cn(
            "border-[1px] w-full -m-[1px] relative duration-700",
            inView && isLoaded && "border-transparent",
          )}
          style={{
            aspectRatio: `${image.size[0]}/${image.size[1]}`, // Tailwind `aspect-[${num}]` fails.
          }}
        >
          <div
            className={cn(
              "group transition-opacity duration-700",
              inView && isLoaded ? "opacity-100" : "opacity-0",
            )}
          >
            <PhotoContent
              image={image}
              priority={priority}
              inView={inView}
              light={light}
              onLoad={() => setIsLoaded(true)}
            />
          </div>
        </div>
      )}
    </InView>
  );
}

/**
 * Supporter component for `Photo` that holds the actual image and its overlaid text.
 */
function PhotoContent({
  image,
  priority,
  inView,
  light,
  onLoad,
}: {
  image: MasonryImage;
  priority: boolean;
  inView: boolean;
  light?: boolean;
  onLoad?: () => void;
}) {
  return (
    <>
      <img
        src={image.src}
        alt={image.alt}
        title={`${image.location} | ${image.year}`}
        width={image.size[0]}
        height={image.size[1]}
        fetchPriority={priority ? "high" : "auto"}
        draggable={false}
        loading={priority ? "eager" : "lazy"}
        className="pointer-events-none" // Prevent tooltips on hover.
        onLoad={onLoad}
      />
      <div
        className={cn(
          "absolute left-0 bottom-0 right-0 flex justify-between font-semibold p-1.5 pr-2 transform transition-all duration-200 opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0",
          light ? "text-white" : "text-black",
          !inView && "hidden",
        )}
      >
        <p className="font-thin">{image.year}</p>
        <p>{image.location}</p>
      </div>
    </>
  );
}
