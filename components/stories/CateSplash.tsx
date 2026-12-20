"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./CateSplash.module.css";

type SplashProps = { biosSeconds: number; osSeconds: number };

export default function CateSplash({ biosSeconds, osSeconds }: SplashProps) {
  const [step, setStep] = useState(biosSeconds > 0 ? 0 : 1);
  const seconds = step === 0 ? biosSeconds : osSeconds;
  const image = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const photo = image.current;
    if (!photo) return;

    const dismiss = () => setStep(step + 1);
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
  }, [seconds, step]);

  if (step > 1 || seconds <= 0) return null;

  return (
    <button
      type="button"
      aria-label={step === 0 ? "Skip CateBIOS" : "Skip CateOS and open the terminal"}
      onClick={() => setStep(step + 1)}
      className={styles.splash}
    >
      <img
        key={step}
        ref={image}
        src={step === 0
          ? "/images/stories/Cate-Bridal-Carry-Fiance-Edition.gif"
          : "/images/stories/CateOS-Extended.gif"}
        alt={step === 0 ? "CateBIOS — Syncing with Leo" : "CateOS — Initializing"}
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-contain"
      />
    </button>
  );
}
