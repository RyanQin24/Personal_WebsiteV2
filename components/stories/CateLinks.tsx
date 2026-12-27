import { ChevronDown, ChevronUp, Link2 } from "lucide-react";
import { useEffect, useState } from "react";
import styles from "./CateFiles.module.css";

type Bookmark = { name: string; url: string };
type Sort = { column: keyof Bookmark; ascending: boolean };

function parseLinks(text: string): Bookmark[] {
  const links: Bookmark[] = [];
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^\s*"([^"]+)"\s*-\s*"(https?:\/\/[^\s"]+)"\s*$/i);
    if (!match) continue;
    const name = match[1].trim();
    const url = match[2];
    if (name && URL.canParse(url)) links.push({ name, url });
  }
  return links;
}

export default function CateLinks({ query }: { query?: string }) {
  const [links, setLinks] = useState<Bookmark[] | "loading" | "error">("loading");
  const [sort, setSort] = useState<Sort | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      try {
        const response = await fetch("/links.txt", { cache: "no-cache", signal });
        if (!response.ok) throw new Error(response.statusText);
        setLinks(parseLinks(await response.text()));
      } catch {
        if (!signal.aborted) setLinks("error");
      }
    }
    load();
    return () => controller.abort();
  }, []);

  const rows = Array.isArray(links) ? links.filter(({ name, url }) =>
    !query || name.toLowerCase().includes(query) || url.toLowerCase().includes(query)
  ) : [];
  if (sort) {
    const { column, ascending } = sort;
    rows.sort((a, b) => a[column].localeCompare(b[column], undefined, { numeric: true })
      * (ascending ? 1 : -1));
  }

  function heading(column: keyof Bookmark, label: string) {
    const sorted = sort?.column === column;
    return (
      <th scope="col" aria-sort={sorted ? (sort.ascending ? "ascending" : "descending") : undefined}>
        <button type="button" onClick={() => setSort({ column, ascending: !sorted || !sort.ascending })}>
          {label}
          {sorted && (sort.ascending ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
        </button>
      </th>
    );
  }

  return (
    <>
      <div className={styles.details}>
        <table aria-label="Links">
          <thead>
            <tr>{heading("name", "Name")}{heading("url", "Link")}</tr>
          </thead>
          <tbody>
            {rows.map(({ name, url }, index) => (
              <tr key={index}>
                <td>
                  <a href={url} target="_blank" rel="noopener noreferrer" title={url}>
                    <Link2 size={17} aria-hidden />
                    {name}
                  </a>
                </td>
                <td>{url}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {links === "loading" && <p role="status">Loading links…</p>}
        {links === "error" && <p role="alert">Couldn’t load links. Reopen Links to try again.</p>}
        {Array.isArray(links) && !rows.length && (
          <p>{query ? "No matching links" : "No links yet."}</p>
        )}
      </div>
      <footer className={styles.status}>
        <span aria-live="polite">
          {Array.isArray(links) && rows.length + (rows.length === 1 ? " link" : " links")}
        </span>
      </footer>
    </>
  );
}
