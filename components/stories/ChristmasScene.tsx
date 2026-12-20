"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { CHRISTMAS_TRACK } from "@/lib/audio/christmas";

export default function ChristmasScene({ onExit }: { onExit: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [failed, setFailed] = useState(false);
  const [mobileFailed, setMobileFailed] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);

  function playMusic() {
    const player = audio.current;
    if (!player || !dialog.current?.open) return;
    player.play().catch((error) => {
      if (error.name !== "AbortError") setNeedsTap(true);
    });
  }

  useLayoutEffect(() => {
    const modal = dialog.current!;
    const player = audio.current!;
    const pause = () => player.pause();
    modal.showModal();
    playMusic();
    window.addEventListener("pagehide", pause);
    window.addEventListener("pageshow", playMusic);
    return () => {
      window.removeEventListener("pagehide", pause);
      window.removeEventListener("pageshow", playMusic);
      pause();
      modal.close();
    };
  }, []);

  function exit() {
    audio.current?.pause();
    dialog.current?.close();
    onExit();
  }

  return (
    <dialog
      ref={dialog}
      aria-label="Christmas with Leo and Cate"
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-black p-0 text-white backdrop:bg-black"
      onCancel={(event) => { event.preventDefault(); exit(); }}
    >
      {failed ? (
        <p role="alert" className="grid h-full place-items-center">Christmas GIF unavailable.</p>
      ) : (
        <picture className="block h-full w-full">
          {!mobileFailed && (
            <source media="(max-width: 639px)" srcSet="/images/stories/Christmas-mobile.gif" />
          )}
          <img
            src="/images/stories/Christmas.gif"
            alt="Leo and Cate beside a Christmas tree and fireplace"
            className="h-full w-full object-contain"
            onError={(event) => {
              if (!mobileFailed && event.currentTarget.currentSrc.endsWith("/Christmas-mobile.gif")) {
                setMobileFailed(true);
                return;
              }
              audio.current?.pause();
              setFailed(true);
            }}
          />
        </picture>
      )}
      <audio ref={audio} src={`/music/${CHRISTMAS_TRACK}`} preload="none" loop
        onPlaying={() => setNeedsTap(false)} />
      <button type="button" onClick={exit}
        className="absolute top-4 right-4 rounded-full border border-white/30 bg-black/75 px-4 py-2 text-sm">
        × Exit
      </button>
      {needsTap && !failed && (
        <button type="button" onClick={playMusic}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-black/80 px-5 py-3">
          Play music
        </button>
      )}
    </dialog>
  );
}
