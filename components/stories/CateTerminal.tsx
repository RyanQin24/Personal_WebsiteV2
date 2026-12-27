"use client";

import { Fragment, useRef, useState, type PointerEvent, type ReactNode } from "react";
import styles from "./CateTerminal.module.css";
import TerminalPrompt from "./TerminalPrompt";

const statusPattern = /(\[(?:STABLE|READY|ACTIVE|RECOVERED|OK)\]|FULLY OPERATIONAL\.)/g;

type TerminalProps = { title: string; output: string };

function useDesktopDrag<T extends HTMLElement>() {
  const item = useRef<T>(null);
  const start = useRef({ x: 0, y: 0, left: 0, top: 0 });
  const dragged = useRef(false);

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary || event.button !== 0 || !item.current) return;
    const rect = item.current.getBoundingClientRect();
    start.current = {
      x: event.clientX,
      y: event.clientY,
      left: rect.left,
      top: rect.top,
    };
    dragged.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const node = item.current;
    if (!node?.parentElement || !event.isPrimary ||
        !event.currentTarget.hasPointerCapture(event.pointerId)) return;

    const dx = event.clientX - start.current.x;
    const dy = event.clientY - start.current.y;
    if (!dragged.current && Math.hypot(dx, dy) < 5) return;
    dragged.current = true;

    const desktop = getComputedStyle(node).position === "fixed"
      ? { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight }
      : node.parentElement.getBoundingClientRect();
    const percent = (offset: number, room: number) =>
      room > 0 ? Math.max(0, Math.min(100, (offset / room) * 100)) : 0;
    const x = percent(start.current.left + dx - desktop.left, desktop.width - node.offsetWidth);
    const y = percent(start.current.top + dy - desktop.top, desktop.height - node.offsetHeight);
    // Matching percentages keep the item inside the desktop when it resizes.
    node.style.left = `${x}%`;
    node.style.top = `${y}%`;
    node.style.translate = `${-x}% ${-y}%`;
  }

  return { item, dragged, handle: { onPointerDown, onPointerMove } };
}

const previewApps = ["Chatbot", "Files", "HD"] as const;
type AppName = "Terminal" | (typeof previewApps)[number];
const icons = {
  Terminal: styles.shortcut,
  Chatbot: styles.chatbot,
  Files: styles.files,
  HD: styles.hd,
};

export default function CateTerminal({ title, output, mobile, desktop }: TerminalProps & {
  mobile: string;
  desktop: string;
}) {
  const [front, setFront] = useState<AppName>("Terminal");
  return (
    <div className={styles.desktop}>
      <DesktopApp label="Terminal" title={title} front={front} activate={setFront}>
        <TerminalContent output={output} />
      </DesktopApp>
      {previewApps.map((label) => (
        <DesktopApp key={label} label={label} title="Photos.LC" front={front} activate={setFront}>
          <picture>
            <source media="(max-width: 639px)" srcSet={mobile} />
            <img
              src={desktop}
              alt={label + " under development — Leo and Cate in the server room"}
              draggable={false}
            />
          </picture>
        </DesktopApp>
      ))}
    </div>
  );
}

function DesktopApp({ label, title, front, activate, children }: {
  label: AppName;
  title: string;
  front: AppName;
  activate: (label: AppName) => void;
  children: ReactNode;
}) {
  const panel = useDesktopDrag<HTMLElement>();
  const photos = label !== "Terminal";
  const [open, setOpen] = useState(false);
  const shortcut = useDesktopDrag<HTMLButtonElement>();

  function close() {
    setOpen(false);
    shortcut.item.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <button
        ref={shortcut.item}
        {...shortcut.handle}
        type="button"
        className={icons[label]}
        onClick={(event) => {
          if (event.detail !== 0 && shortcut.dragged.current) return;
          setOpen(true);
          activate(label);
        }}
        aria-expanded={open}
      >
        {label}
      </button>
      {open && (
        <section
          ref={panel.item}
          className={photos ? styles.photos : styles.terminal}
          aria-labelledby={label + "-title"}
          style={{ zIndex: front === label ? 2 : 1 }}
          onPointerDownCapture={() => activate(label)}
          onFocus={() => activate(label)}
        >
          <header className={styles.header} {...panel.handle}>
            <div className={styles.lights}>
              <button
                type="button"
                aria-label={photos ? "Close Photos.LC" : "Close terminal"}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={close}
                autoFocus
              />
              <span />
              <span />
            </div>
            <h1 id={label + "-title"} className={styles.title}>
              {title}
            </h1>
            <span className={styles.session} aria-hidden="true">
              {photos ? "" : "tty.LC"}
            </span>
          </header>
          {children}
        </section>
      )}
    </>
  );
}

function TerminalContent({ output }: { output: string }) {
  const lines = output.split(/\r?\n/);
  const noticeStart = lines.findIndex((line) =>
    line.includes("CRITICAL SECURITY SYSTEM NOTICE"),
  );
  const noticeEnd = lines.findIndex(
    (line, index) => index > noticeStart + 1 && /^-{3,}$/.test(line),
  );

  return (
    <>

      <pre className={styles.output} aria-label="Cate BIOS startup output">
        <code>
          {lines.map((line, index) => {
            const isDivider = /^-{3,}$/.test(line);
            const isNotice =
              noticeStart >= 0 &&
              index >= noticeStart - 1 &&
              (noticeEnd < 0 || index <= noticeEnd);
            const className = [
              index === 0 || /^\[[^\]]+\]$/.test(line) ? styles.heading : "",
              isDivider ? styles.divider : "",
              isNotice ? styles.warning : "",
              line.includes("CRITICAL SECURITY SYSTEM NOTICE")
                ? styles.noticeTitle
                : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <Fragment key={index}>
                <span className={className || undefined}>
                  {line.split(statusPattern).map((part, partIndex) =>
                    partIndex % 2 === 1 ? (
                      <span key={partIndex} className={styles.success}>
                        {part}
                      </span>
                    ) : (
                      part
                    ),
                  )}
                </span>
                {index < lines.length - 1 ? "\n" : null}
              </Fragment>
            );
          })}
        </code>
      </pre>

      <TerminalPrompt />
    </>
  );
}
