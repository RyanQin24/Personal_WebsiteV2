import { useEffect, useRef } from "react";
import styles from "./DisplayTest.module.css";

const frameInterval = 1000 / 30;

export default function WhiteNoise({ live = false }: { live?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const surface = canvas.current!;
    const context = surface.getContext("2d", { alpha: false });
    if (!context) return;

    let frame = 0;
    const observer = new ResizeObserver(([entry]) => {
      cancelAnimationFrame(frame);
      const { width, height } = entry.contentRect;
      if (!width || !height) return;

      // Keep the grain square and the work per frame bounded on high-resolution displays.
      const scale = Math.min(1, 960 / Math.max(width, height));
      surface.width = Math.round(width * scale);
      surface.height = Math.round(height * scale);
      const image = context.createImageData(surface.width, surface.height);
      const pixels = image.data;
      pixels.fill(255); // Alpha stays opaque for the lifetime of this buffer.

      const draw = () => {
        for (let i = 0; i < pixels.length; i += 4) {
          const gray = Math.floor(Math.random() * 256);
          pixels[i] = pixels[i + 1] = pixels[i + 2] = gray;
        }
        context.putImageData(image, 0, 0);
      };

      draw();
      if (!live) return;

      let last = performance.now();
      function animate(now: number) {
        const elapsed = now - last;
        if (elapsed >= frameInterval) {
          last = now - (elapsed % frameInterval);
          draw();
        }
        frame = requestAnimationFrame(animate);
      }
      frame = requestAnimationFrame(animate);
    });

    observer.observe(surface);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [live]);

  return <canvas className={styles.noise} ref={canvas} aria-hidden="true" />;
}
