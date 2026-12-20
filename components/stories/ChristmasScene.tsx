"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { CHRISTMAS_TRACK } from "@/lib/audio/christmas";

export default function ChristmasScene({ onExit }: { onExit: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [failed, setFailed] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);

  function syncPlayback() {
    const player = audio.current;
    const gif = image.current;
    if (!player) return;
    if (!dialog.current?.open || document.hidden || !gif?.complete ||
        !gif.naturalWidth || !gif.getClientRects().length) {
      player.pause();
      return;
    }
    player.play().catch((error) => {
      if (error.name !== "AbortError") setNeedsTap(true);
    });
  }

  useLayoutEffect(() => {
    const modal = dialog.current!;
    const player = audio.current!;
    const pause = () => player.pause();
    modal.showModal();
    syncPlayback();
    document.addEventListener("visibilitychange", syncPlayback);
    window.addEventListener("pagehide", pause);
    window.addEventListener("pageshow", syncPlayback);
    return () => {
      document.removeEventListener("visibilitychange", syncPlayback);
      window.removeEventListener("pagehide", pause);
      window.removeEventListener("pageshow", syncPlayback);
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
        <img
          ref={image}
          src="/images/stories/Christmas.gif"
          alt="Leo and Cate beside a Christmas tree and fireplace"
          className="h-full w-full object-contain"
          onLoad={syncPlayback}
          onError={() => { audio.current?.pause(); setFailed(true); }}
        />
      )}
      <audio ref={audio} src={`/music/${CHRISTMAS_TRACK}`} preload="none" loop
        onPlaying={() => setNeedsTap(false)} />
      <button type="button" onClick={exit}
        className="absolute top-4 right-4 rounded-full border border-white/30 bg-black/75 px-4 py-2 text-sm">
        × Exit
      </button>
      {needsTap && !failed && (
        <button type="button" onClick={syncPlayback}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-black/80 px-5 py-3">
          Play music
        </button>
      )}
    </dialog>
  );
}
