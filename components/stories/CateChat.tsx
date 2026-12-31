"use client";

import { Mic, MicOff, Pause, Play, Volume2, VolumeX } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useRef, useState, type Ref } from "react";
import { checkCate, createCateSession } from "./cateSession";
import styles from "./CateChat.module.css";

// Build the two ribbons once. Only their height changes with the audio level.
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

function VoiceMeter({ ref, preview, live }: { ref: Ref<SVGSVGElement>; preview: boolean; live: boolean }) {
  const gradient = useId();
  return (
    <svg
      ref={ref}
      className={styles.meter}
      data-active={preview}
      data-live={live}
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

type Phase = "checking" | "preview" | "simulating" | "ready" | "connecting" | "live";

export default function CateChat() {
  const [phase, setPhase] = useState<Phase>("checking");
  const [notice, setNotice] = useState("");
  const current = useRef<ReturnType<typeof createCateSession> | null>(null);
  const meter = useRef<SVGSVGElement>(null);
  const [micMuted, setMicMuted] = useState(false);
  const [speakerMuted, setSpeakerMuted] = useState(false);
  const live = phase === "live";
  const preview = phase === "preview" || phase === "simulating";
  const running = live || phase === "connecting" || phase === "simulating";
  const Microphone = micMuted ? MicOff : Mic;
  const Speaker = speakerMuted ? VolumeX : Volume2;
  const Action = running ? Pause : Play;

  function end(message = "") {
    current.current?.close();
    current.current = null;
    setPhase("ready");
    setNotice(message);
    meter.current?.style.removeProperty("--level");
  }

  useEffect(() => {
    let mounted = true;
    checkCate().then(({ enabled }) => {
      if (mounted) setPhase(enabled ? "ready" : "preview");
    }).catch(() => {
      if (mounted) setPhase("preview");
    });
    const leave = () => { if (current.current) end("Chat ended"); };
    const hide = () => { if (document.hidden) leave(); };
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", hide);
    return () => {
      mounted = false;
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", hide);
      current.current?.close();
      current.current = null;
    };
  }, []);

  function toggleChat() {
    if (preview) {
      setPhase(running ? "preview" : "simulating");
      return;
    }
    if (current.current) return end();
    setPhase("connecting");
    setNotice("");
    const session = createCateSession(
      () => setPhase("live"),
      (level) => meter.current?.style.setProperty("--level", String(0.18 + level * 0.82)),
      end,
    );
    current.current = session;
    session.muteMic(micMuted);
    session.muteSpeaker(speakerMuted);
    void session.start();
  }

  let status = "Start shares mic audio with Grok";
  if (phase === "checking") status = "Checking availability…";
  if (preview) status = "Development in Progress";
  if (phase === "connecting") status = "Connecting…";
  if (live) status = micMuted ? "Microphone muted" : "Voice chat active";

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
      <VoiceMeter ref={meter} preview={phase === "simulating" && !micMuted} live={live} />
      <p role="status" className={styles.status} data-alert={preview || !!notice}>
        {notice || status}
      </p>
      <div className={styles.controls} role="group" aria-label={preview ? "Voice chat preview" : "Voice chat"}>
        <button
          type="button"
          aria-label="Mute microphone"
          aria-pressed={micMuted}
          title={micMuted ? "Unmute microphone" : "Mute microphone"}
          onClick={() => {
            current.current?.muteMic(!micMuted);
            setMicMuted(!micMuted);
          }}
        >
          <Microphone size={22} strokeWidth={1.8} aria-hidden="true" />
        </button>
        <button
          type="button"
          className={styles.action}
          onClick={toggleChat}
          disabled={phase === "checking"}
          title={preview ? "Visual preview only. No audio is recorded or played."
            : running ? "Pause and clear this conversation" : "Start a new voice chat with Grok"}
        >
          <Action size={18} fill="currentColor" aria-hidden="true" />
          {running ? "Pause" : "Start"}
        </button>
        <button
          type="button"
          aria-label="Mute speaker"
          aria-pressed={speakerMuted}
          title={speakerMuted ? "Unmute speaker" : "Mute speaker"}
          onClick={() => {
            current.current?.muteSpeaker(!speakerMuted);
            setSpeakerMuted(!speakerMuted);
          }}
        >
          <Speaker size={22} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
