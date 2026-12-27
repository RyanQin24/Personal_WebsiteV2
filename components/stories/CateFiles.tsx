"use client";

import {
  ChevronLeft, ChevronRight, Download, FileText, HardDrive, House,
  Image as Picture, LayoutGrid, Link2, List, Search, X, type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import CateLinks from "./CateLinks";
import styles from "./CateFiles.module.css";

const shortcuts = [
  { name: "Pictures", icon: Picture },
  { name: "Downloads", icon: Download },
  { name: "Documents", icon: FileText },
  { name: "Links", icon: Link2 },
  { name: "Disks", icon: HardDrive },
] as const;

const folders = ["Wallpapers", "Screenshots", "Favorites"] as const;
type Place = (typeof shortcuts)[number]["name"] | (typeof folders)[number] | "Home" | "HD";
type Photo = { name: string; src: string; thumbnail?: string; alt: string; crop?: string };
type Entry = Photo | { name: string; to: Place; icon?: LucideIcon };
type Library = Record<Exclude<Place, "Links">, Record<string, Entry[]>>;

const fiance: Photo = {
  name: "Fiancé Edition",
  src: "/images/stories/Cate-Bridal-Carry-Fiance-Edition.gif",
  alt: "Cate Fiancé Edition startup screen with Leo carrying Cate through the city",
  crop: styles.fiance,
};
const christmas: Photo = {
  name: "Christmas",
  src: "/images/stories/Christmas.gif",
  thumbnail: "/images/stories/Christmas-preview.webp",
  alt: "Leo and Cate beside a Christmas tree and fireplace",
};
const wallpaper: Photo = {
  name: "Leo & Cate",
  src: "/images/stories/Desktop.png",
  alt: "Leo and Cate desktop wallpaper",
};

function library(serverRoom: string): Library {
  const server: Photo = {
    name: "Server Room",
    src: serverRoom,
    thumbnail: serverRoom.endsWith(".gif") ? "/images/stories/Chatbot-preview.webp" : serverRoom,
    crop: styles.server,
    alt: "Leo and Cate working together in the server room",
  };
  const albums = folders.map((name) => ({ name, to: name }));
  return {
    Home: { Shortcuts: shortcuts.map((item) => ({ ...item, to: item.name })) },
    Pictures: { Folders: albums, Images: [fiance, christmas, server] },
    Wallpapers: { Images: [wallpaper] },
    Screenshots: { Images: [fiance, server] },
    Favorites: { Images: [christmas, wallpaper] },
    Downloads: { Images: [fiance, wallpaper] },
    Documents: {},
    Disks: {
      Disks: [
        { name: "CateOS", to: "Home", icon: HardDrive },
        { name: "HD", to: "HD" },
      ],
    },
    HD: { Folders: albums },
  };
}

function EntryIcon({ entry }: { entry: Entry }) {
  if ("src" in entry) {
    return (
      <span className={styles.thumb}>
        <Image unoptimized width={320} height={180} src={entry.thumbnail ?? entry.src}
          className={entry.crop} alt="" draggable={false} />
      </span>
    );
  }
  if (entry.icon) return <entry.icon className={styles.symbol} aria-hidden />;
  if (entry.to === "HD") {
    return (
      <Image unoptimized width={64} height={64} className={styles.symbol}
        src="/images/stories/HD.png" alt="" draggable={false} />
    );
  }
  return (
    <svg className={styles.folder} viewBox="0 0 124 96" aria-hidden>
      <use href={"/images/stories/Folders.svg#" + entry.to} />
    </svg>
  );
}

export default function CateFiles({ serverRoom }: { serverRoom: string }) {
  const [history, setHistory] = useState<Place[]>(["Home", "Pictures"]);
  const [index, setIndex] = useState(1);
  const [search, setSearch] = useState<string | null>(null);
  const [list, setList] = useState(false);
  const [size, setSize] = useState(1);
  const [photo, setPhoto] = useState<Photo | null>(null);
  const lastImage = useRef<HTMLButtonElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);

  const place = history[index];
  const isLinks = place === "Links";
  const query = search?.trim().toLowerCase();
  const groups = isLinks ? [] : Object.entries(library(serverRoom)[place]).map(([heading, items]) => ({
    heading,
    items: query ? items.filter(({ name }) => name.toLowerCase().includes(query)) : items,
  }));
  const count = groups.reduce((sum, group) => sum + group.items.length, 0);

  function navigate(to: Place) {
    if (to !== place) {
      setHistory([...history.slice(0, index + 1), to]);
      setIndex(index + 1);
    }
    setSearch(null);
  }

  function step(delta: number) {
    setIndex(index + delta);
    setSearch(null);
  }

  useLayoutEffect(() => {
    if (!photo) lastImage.current?.focus({ preventScroll: true });
  }, [photo]);

  return (
    <div
      className={styles.files}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        if (photo) {
          setPhoto(null);
        } else if (search !== null) {
          setSearch(null);
          searchButton.current?.focus();
        } else {
          return; // Let the desktop close the window.
        }
        event.stopPropagation();
      }}
    >
      <aside className={styles.sidebar} inert={!!photo}>
        <div className={styles.brand}>
          <div role="img" aria-label="Cate Fiancé Edition" className={styles.wordmark} />
        </div>
        <nav aria-label="Files shortcuts">
          {shortcuts.map(({ name, icon: Icon }) => (
            <button
              type="button"
              key={name}
              data-place={name}
              aria-current={place === name}
              onClick={() => navigate(name)}
            >
              <Icon aria-hidden />
              {name}
            </button>
          ))}
        </nav>
        <div className={styles.signature} role="img" aria-label="Leo and Cate" />
      </aside>
      <section className={styles.browser} aria-label="File browser" inert={!!photo}>
        <div className={styles.toolbar}>
          <button type="button" aria-label="Back" disabled={!index} onClick={() => step(-1)}>
            <ChevronLeft />
          </button>
          <button type="button" aria-label="Forward" disabled={index === history.length - 1}
            onClick={() => step(1)}>
            <ChevronRight />
          </button>
          <button type="button" className={styles.home} aria-label="Home" onClick={() => navigate("Home")}>
            <House />
          </button>
          {search === null ? (
            <h2 className={styles.path}><ChevronRight aria-hidden />{place}</h2>
          ) : (
            <input
              autoFocus
              className={styles.query}
              aria-label="Search current folder"
              placeholder={"Search " + place}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          )}
          <button type="button" ref={searchButton} aria-label={search === null ? "Search" : "Close search"}
            onClick={() => setSearch(search === null ? "" : null)}>
            {search === null ? <Search /> : <X />}
          </button>
          {!isLinks && (
            <div className={styles.views}>
              <button type="button" aria-label="Grid view" aria-pressed={!list} onClick={() => setList(false)}>
                <LayoutGrid />
              </button>
              <button type="button" aria-label="List view" aria-pressed={list} onClick={() => setList(true)}>
                <List />
              </button>
            </div>
          )}
        </div>
        {isLinks ? <CateLinks query={query} /> : (
          <>
            <div key={place} className={styles.content} data-size={size} data-list={list}>
              {groups.map(({ heading, items }) => items.length > 0 && (
                <section className={styles.group} key={heading}>
                  <h3>{heading}</h3>
                  <div className={styles.entries}>
                    {items.map((entry) => (
                      <button
                        key={entry.name}
                        type="button"
                        className={styles.tile}
                        onClick={(event) => {
                          if ("src" in entry) {
                            lastImage.current = event.currentTarget;
                            setPhoto(entry);
                          } else {
                            navigate(entry.to);
                          }
                        }}
                      >
                        <EntryIcon entry={entry} />
                        <span>{entry.name}</span>
                      </button>
                    ))}
                  </div>
                </section>
              ))}
              {!count && <p>{query ? "No matching items" : "This folder is empty."}</p>}
            </div>
            <footer className={styles.status}>
              <span aria-live="polite">{count} {count === 1 ? "item" : "items"}</span>
              <Picture size={14} aria-hidden />
              <input type="range" min={0} max={2} value={size} aria-label="Icon size" disabled={list}
                onChange={(event) => setSize(event.target.valueAsNumber)} />
              <Picture size={20} aria-hidden />
            </footer>
          </>
        )}
      </section>
      {photo && (
        <div className={styles.viewer}>
          <div>
            <button type="button" aria-label="Back to folder" autoFocus onClick={() => setPhoto(null)}>
              <ChevronLeft />
            </button>
            {photo.name}
          </div>
          <Image unoptimized width={1920} height={1080} src={photo.src}
            alt={photo.alt} draggable={false} />
        </div>
      )}
    </div>
  );
}
