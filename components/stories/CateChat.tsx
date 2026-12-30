"use client";

import { Mic, MicOff, Pause, Play, Volume2, VolumeX } from "lucide-react";
import Image from "next/image";
import { useId, useState } from "react";
import styles from "./CateChat.module.css";

// Build the two ribbons once. Only their height changes with the preview level.
function ribbon(second: boolean) {
  return Array.from({ length: 23 }, (_, index) => {
    const fraction = index / 22;
    const phase = fraction * 1.45;
    const edge = index === 0 || index === 22;
    const points = Array.from({ length: 170 }, (_, step) => {
      const x = step * 4;
      const u = x / 338 - 1;
      const envelope = (1 - u * u) ** 2.45 * (0.4 + 0.61 * Math.exp(-10 * u * u));
      const wave = second
        ? 0.77 * Math.cos(u * 11.45 - 0.8 - phase * 1.82) + 0.17 * Math.sin(u * 19.7 + phase)
        : Math.sin(u * 8.4 + 1.2 + phase * 2.45) * (0.73 + 0.3 * Math.cos(phase * 2.35))
          + 0.36 * Math.sin(u * 15.8 + phase + 0.73);
      return x + "," + (70 + 43 * envelope * wave).toFixed(2);
    });
    return (
      <polyline
        key={index}
        points={points.join(" ")}
        strokeOpacity={edge ? 0.98 : 0.11 + 0.22 * fraction}
        strokeWidth={edge ? 1.3 : 0.62}
        vectorEffect="non-scaling-stroke"
      />
    );
  });
}

const front = ribbon(false);
const back = ribbon(true);

function VoiceMeter({ active }: { active: boolean }) {
  const gradient = useId();
  return (
    <svg
      className={styles.meter}
      data-active={active}
      viewBox="0 0 676 152"
      preserveAspectRatio="none"
      fill="none"
      stroke={`url(#${gradient})`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradient}>
          <stop stopColor="#cc30ff" stopOpacity="0" />
          <stop offset=".17" stopColor="#c679ff" />
          <stop offset=".33" stopColor="#8762ff" />
          <stop offset=".46" stopColor="#379bff" />
          <stop offset=".56" stopColor="#68daff" />
          <stop offset=".72" stopColor="#27e7ff" />
          <stop offset=".85" stopColor="#34ecc4" />
          <stop offset="1" stopColor="#42e8b1" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g>{front}</g>
      <g>{back}</g>
    </svg>
  );
}

export default function CateChat() {
  const [running, setRunning] = useState(false);
  const [micMuted, setMicMuted] = useState(false);
  const [speakerMuted, setSpeakerMuted] = useState(false);
  const Microphone = micMuted ? MicOff : Mic;
  const Speaker = speakerMuted ? VolumeX : Volume2;
  const Action = running ? Pause : Play;

  return (
    <div className={styles.chat}>
      <Image
        className={styles.brand}
        src="/images/stories/CateChat.svg"
        alt="Cate Chat"
        width={211}
        height={23}
        draggable={false}
        unoptimized
      />
      <VoiceMeter active={running && !micMuted} />
      <p role="status" className={styles.status}>Development in Progress</p>
      <div className={styles.controls} role="group" aria-label="Voice chat preview">
        <button
          type="button"
          aria-label="Mute microphone"
          aria-pressed={micMuted}
          title={micMuted ? "Unmute microphone" : "Mute microphone"}
          onClick={() => setMicMuted(!micMuted)}
        >
          <Microphone size={22} strokeWidth={1.8} aria-hidden="true" />
        </button>
        <button
          type="button"
          className={styles.action}
          onClick={() => setRunning(!running)}
          title="Visual preview only. No audio is recorded or played."
        >
          <Action size={18} fill="currentColor" aria-hidden="true" />
          {running ? "Pause" : "Start"}
        </button>
        <button
          type="button"
          aria-label="Mute speaker"
          aria-pressed={speakerMuted}
          title={speakerMuted ? "Unmute speaker" : "Mute speaker"}
          onClick={() => setSpeakerMuted(!speakerMuted)}
        >
          <Speaker size={22} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
