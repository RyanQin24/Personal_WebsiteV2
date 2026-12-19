"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./CateSplash.module.css";

export default function CateSplash({ seconds }: { seconds: number }) {
  const image = useRef<HTMLImageElement>(null);
  const [visible, setVisible] = useState(seconds > 0);

  useEffect(() => {
    const photo = image.current;
    if (!photo || !visible) return;

    const dismiss = () => setVisible(false);
    // Allow slow connections time to load, but never block the terminal indefinitely.
    let timer = window.setTimeout(dismiss, 15000);
    const start = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(dismiss, seconds * 1000);
    };

    if (photo.complete) {
      if (photo.naturalWidth) start();
      else dismiss();
    } else {
      photo.addEventListener("load", start);
      photo.addEventListener("error", dismiss);
    }
    return () => {
      window.clearTimeout(timer);
      photo.removeEventListener("load", start);
      photo.removeEventListener("error", dismiss);
    };
  }, [seconds, visible]);

  if (!visible) return null;

  return (
    <button
      type="button"
      aria-label="Skip Cate startup and open the terminal"
      onClick={() => setVisible(false)}
      className={styles.splash}
    >
      <img
        ref={image}
        src="/images/stories/Cate-Bridal-Carry-Fiance-Edition.gif"
        alt="Cate Fiancé Edition — Syncing with Leo"
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-contain"
      />
    </button>
  );
}
