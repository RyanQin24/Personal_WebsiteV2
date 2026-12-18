"use client";

import { AUTHOR } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";

type ProfilePhotoProps = {
  /** Either one image, or an array of images for different themes: [light, dark]. */
  src: string | [string, string];
  /** Image's original size in pixels. Must be square. */
  size: number | [number, number];
};

export default function ProfilePhoto({ src, size }: ProfilePhotoProps) {
  const { resolvedTheme, setTheme } = useTheme();

  const handleClick = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  const images = Array.isArray(src) ? src : [src, src];
  const sizes = Array.isArray(size) ? size : [size, size];

  return (
    <div
      className="relative border rounded-full overflow-hidden size-36 sm:size-32 aspect-square grow-0 shrink-0"
      onClick={handleClick}
    >
      {images.map((imageSrc, index) => (
        <img
          key={index}
          src={imageSrc}
          aria-label={`${index === 1 ? "Dark" : "Light"} Profile Photo | ${
            AUTHOR.name
          }`} // aria-label instead of title to prevent tooltip on hover.
          alt={`${index === 1 ? "Dark" : "Light"} Profile Photo | ${
            AUTHOR.name
          }`}
          width={sizes[index]}
          height={sizes[index]}
          fetchPriority="high"
          draggable={false}
          className={cn(
            "absolute inset-0 transition-opacity duration-200 rounded-full cursor-pointer",
            index === 0 ? "opacity-100 dark:opacity-0" : "opacity-0 dark:opacity-100",
          )}
        />
      ))}
    </div>
  );
}
