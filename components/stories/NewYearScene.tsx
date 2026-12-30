"use client";

import { useLayoutEffect, useRef, useState } from "react";

const TV_URL = "https://youtu.be/dQw4w9WgXcQ?si=LULLAxA8dmSRbQkP";

// Screen corners in each GIF's native pixels, clockwise from the top left.
const tvScreens = {
  desktop: { viewBox: "0 0 1672 941", points: "40,40 747,144 747,600 38,596" },
  mobile: { viewBox: "0 0 720 1280", points: "27,20 694,20 694,388 27,388" },
};

export const newYearPhoto = {
  name: "New Year",
  src: "/images/stories/New-Year.gif",
  mobile: "/images/stories/New-Year-mobile.gif",
  thumbnail: "/images/stories/New-Year-preview.webp",
  alt: "Leo carrying Cate beside a snowy window and a Happy New Year projection",
};

export function NewYearPicture() {
  const [mobileFailed, setMobileFailed] = useState(false);
  const [failed, setFailed] = useState(false);
  const [screen, setScreen] = useState<typeof tvScreens.desktop | null>(null);

  if (failed) {
    return <p role="alert" className="grid h-full place-items-center">New Year GIF unavailable.</p>;
  }

  return (
    <span className="relative block h-full min-h-0 w-full">
      <picture>
        {!mobileFailed && (
          <source media="(max-width: 639px)" srcSet={newYearPhoto.mobile} />
        )}
        <img
          src={newYearPhoto.src}
          alt={newYearPhoto.alt}
          draggable={false}
          className="h-full w-full object-contain"
          onLoad={(event) => {
            const mobile = event.currentTarget.currentSrc.endsWith(newYearPhoto.mobile);
            setScreen(mobile ? tvScreens.mobile : tvScreens.desktop);
          }}
          onError={(event) => {
            if (!mobileFailed && event.currentTarget.currentSrc.endsWith(newYearPhoto.mobile)) {
              setMobileFailed(true);
            } else {
              setFailed(true);
            }
          }}
        />
      </picture>
      {screen && (
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox={screen.viewBox}
          preserveAspectRatio="xMidYMid meet"
        >
          <a href={TV_URL} target="_blank" rel="noopener noreferrer"
            aria-label="Open the TV link in a new tab" className="group cursor-pointer">
            <polygon points={screen.points} fill="transparent" pointerEvents="fill"
              className="group-focus-visible:stroke-white" strokeWidth="3" />
          </a>
        </svg>
      )}
    </span>
  );
}

export default function NewYearScene({ onExit }: { onExit: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    return () => modal.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label="New Year with Leo and Cate"
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-black p-0 text-white backdrop:bg-black"
      onCancel={onExit}
    >
      <NewYearPicture />
      <button type="button" onClick={onExit}
        className="absolute top-4 right-4 rounded-full border border-white/30 bg-black/75 px-4 py-2 text-sm">
        × Exit
      </button>
    </dialog>
  );
}
