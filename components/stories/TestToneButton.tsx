import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { claimPlaybackSession, resumeForPlayback } from "@/components/audio/audioCompatibility";
import styles from "./DisplayTest.module.css";

type Tone = {
  context: AudioContext;
  oscillator: OscillatorNode;
  gain: GainNode;
  release: () => void;
};

export default function TestToneButton({ display }: {
  display: RefObject<HTMLDialogElement | null>;
}) {
  const tone = useRef<Tone | null>(null);
  const [status, setStatus] = useState<"off" | "playing" | "error">("off");

  const stop = useCallback(() => {
    if (!tone.current) return;
    const { context, oscillator, gain, release } = tone.current;
    tone.current = null;
    setStatus("off");
    context.onstatechange = null;
    release();

    if (context.state !== "running") {
      void context.close();
      return;
    }
    // Fade the signal briefly to avoid a click at an arbitrary point in the wave.
    gain.gain.setTargetAtTime(0, context.currentTime, 0.003);
    oscillator.onended = () => void context.close();
    oscillator.stop(context.currentTime + 0.02);
  }, []);

  useEffect(() => {
    function handleVisibility() {
      if (document.hidden) stop();
    }
    function handleFocus(event: FocusEvent) {
      const modal = event.target instanceof Element && event.target.closest("dialog");
      if (modal && modal !== display.current) stop();
    }
    document.addEventListener("visibilitychange", handleVisibility);
    document.addEventListener("focusin", handleFocus);
    window.addEventListener("pagehide", stop);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      document.removeEventListener("focusin", handleFocus);
      window.removeEventListener("pagehide", stop);
      stop();
    };
  }, [display, stop]);

  async function toggle() {
    if (tone.current) return stop();
    if (document.hidden) return;

    let context: AudioContext;
    try {
      context = new AudioContext();
    } catch {
      setStatus("error");
      return;
    }

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = 1000;
    gain.gain.value = 0;
    oscillator.connect(gain).connect(context.destination);
    tone.current = { context, oscillator, gain, release: claimPlaybackSession() };
    oscillator.start();
    try {
      await resumeForPlayback(context);
      // A second press or leaving the desktop may have cancelled startup.
      if (tone.current?.context !== context) return;
      gain.gain.setTargetAtTime(0.05, context.currentTime, 0.003);
      context.onstatechange = () => {
        if (context.state !== "running") stop();
      };
      setStatus("playing");
    } catch {
      if (tone.current?.context !== context) return;
      stop();
      setStatus("error");
    }
  }

  const playing = status === "playing";
  return (
    <>
      <button
        type="button"
        className={styles.tone}
        aria-label="1 kHz sine wave"
        aria-pressed={playing}
        title={playing ? "Stop 1 kHz sine wave" : "Play 1 kHz sine wave"}
        onClick={toggle}
      >
        <svg width="24" height="20" viewBox="0 0 24 20" aria-hidden>
          <path d="M1 10C5 -1 8 -1 12 10S19 21 23 10" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" />
        </svg>
        1 kHz
      </button>
      {status === "error" && <p role="alert">Audio unavailable. Try the 1 kHz button again.</p>}
    </>
  );
}
