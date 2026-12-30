"use client";

import { Joystick } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./DisplayTest.module.css";
import TestToneButton from "./TestToneButton";
import WhiteNoise from "./WhiteNoise";

const patterns = [
  { name: "Red", background: "#ff0000" },
  { name: "Green", background: "#00ff00" },
  { name: "Blue", background: "#0000ff" },
  { name: "White", background: "#ffffff" },
  {
    name: "SMPTE Color Bars",
    label: "SMPTE",
    background: "url('/images/stories/SMPTE.svg') center / 100% 100% no-repeat",
  },
  { name: "White Noise", label: "Noise", background: "#808080", noise: true },
];

export default function DisplayTest({ onOpenPhotos }: {
  onOpenPhotos: (from: HTMLButtonElement) => void;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const pattern = index === null ? null : patterns[index];
  const dialog = useRef<HTMLDialogElement>(null);
  const screen = useRef<HTMLButtonElement>(null);
  const pendingTap = useRef<number | null>(null);

  function start(patternIndex: number) {
    setIndex(patternIndex);
    dialog.current?.showModal();
    // The modal still fills the viewport if native fullscreen is unavailable.
    screen.current?.requestFullscreen?.({ navigationUI: "hide" }).catch(() => {});
  }

  function exit() {
    if (document.fullscreenElement === screen.current) {
      void document.exitFullscreen();
    }
    dialog.current?.close();
  }

  useEffect(() => {
    const surface = screen.current!;
    const modal = dialog.current!;
    // Browsers may handle Escape themselves without delivering a key event.
    function fullscreenChanged() {
      if (document.fullscreenElement !== surface) modal.close();
    }
    surface.addEventListener("fullscreenchange", fullscreenChanged);
    return () => {
      surface.removeEventListener("fullscreenchange", fullscreenChanged);
      if (pendingTap.current !== null) window.clearTimeout(pendingTap.current);
    };
  }, []);

  function step(direction: number) {
    setIndex((current) =>
      current === null ? null : (current + direction + patterns.length) % patterns.length,
    );
  }

  function advance() {
    if (!window.matchMedia("(pointer: coarse)").matches) {
      step(1);
    } else if (pendingTap.current !== null) {
      exit();
    } else {
      // Wait for a possible second tap so exiting never flashes another pattern.
      pendingTap.current = window.setTimeout(() => {
        pendingTap.current = null;
        step(1);
      }, 320);
    }
  }

  return (
    <>
      <div className={styles.controls}>
        <div className={styles.intro}>
          <Image src="/images/stories/HD.png" alt="" width={56} height={56} unoptimized draggable={false} />
          <div>
            <h2>Display Test Sequence</h2>
            <p>Select a pattern to start in full screen.</p>
          </div>
          <TestToneButton display={dialog} />
          <button
            type="button"
            className={styles.joystick}
            title="Games"
            aria-label="Games"
            onClick={(event) => onOpenPhotos(event.currentTarget)}
          >
            <Joystick aria-hidden />
          </button>
        </div>
        <div className={styles.patterns}>
          {patterns.map(({ name, label, background, noise }, i) => (
            <button key={name} type="button" aria-label={name} title={name} onClick={() => start(i)}>
              <span style={{ background }}>{noise && <WhiteNoise />}</span>
              {label ?? name}
            </button>
          ))}
        </div>
        <footer className={styles.help}>
          <span className={styles.keyboard}>Click or use <kbd>←</kbd> <kbd>→</kbd> to change pattern</span>
          <span className={styles.keyboard}><kbd>Esc</kbd> or <kbd>F11</kbd> to exit</span>
          <span className={styles.touch}>Tap to change pattern</span>
          <span className={styles.touch}>Double-tap to exit</span>
        </footer>
      </div>
      <dialog
        className={styles.modal}
        ref={dialog}
        aria-label="Display Test Sequence"
        onClose={() => {
          setIndex(null);
          if (pendingTap.current !== null) window.clearTimeout(pendingTap.current);
          pendingTap.current = null;
        }}
        onCancel={(event) => {
          event.preventDefault();
          exit();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" || event.key === "F11") {
            event.preventDefault();
            event.stopPropagation();
            exit();
          } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            if (!event.repeat) step(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        <button
          type="button"
          ref={screen}
          className={styles.screen}
          style={{ background: pattern?.background }}
          aria-label={pattern ? pattern.name + " screen. Next pattern" : undefined}
          onClick={advance}
        >
          {pattern?.noise && <WhiteNoise live />}
          <span className={styles.hint}>
            <span className={styles.keyboard}>Press <kbd>Esc</kbd> or <kbd>F11</kbd> to exit</span>
            <span className={styles.touch}>Double-tap to exit</span>
          </span>
        </button>
      </dialog>
    </>
  );
}
