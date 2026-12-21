"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Entry } from "@/lib/docs";

const score = (e: Entry, words: string[]) => {
  const title = e.title.toLowerCase(), text = e.text.toLowerCase();
  let sum = 0;
  for (const w of words) {
    if (title === w) sum += 20;
    else if (title.startsWith(w)) sum += 10;
    else if (title.includes(w)) sum += 6;
    else if (text.includes(w)) sum += 1;
    else return 0;
  }
  return sum;
};

const around = (text: string, word: string) => {
  const at = Math.max(0, text.toLowerCase().indexOf(word) - 40);
  return (at ? "…" : "") + text.slice(at, at + 130);
};

export function Search() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const router = useRouter();

  const open = () => {
    dialog.current?.showModal();
    if (entries) return;
    setFailed(false);
    fetch("/search.json").then((r) => (r.ok ? r.json() : Promise.reject())).then(setEntries, () => setFailed(true));
  };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).matches?.("input, textarea");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        open();
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = words.length && entries
    ? entries.map((e) => [score(e, words), e] as const).filter(([s]) => s).sort((a, b) => b[0] - a[0]).slice(0, 8).map(([, e]) => e)
    : [];

  const go = (e: Entry) => {
    dialog.current?.close();
    router.push(e.href);
  };

  return (
    <>
      <button className="search-open" onClick={open}>Search<kbd>/</kbd></button>
      <dialog ref={dialog} className="search" aria-label="Search the docs" onClick={(e) => e.target === dialog.current && dialog.current.close()}>
        <div>
          <input autoFocus type="search" placeholder="Search the guide and the book" aria-label="Search the guide and the book"
            role="combobox" aria-expanded={found.length > 0} aria-controls="found" aria-activedescendant={found.length ? `found-${at}` : undefined}
            value={query} onChange={(e) => { setQuery(e.target.value); setAt(0); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                if (found.length) setAt((at + (e.key === "ArrowDown" ? 1 : found.length - 1)) % found.length);
              } else if (e.key === "Enter" && found[at]) go(found[at]);
            }} />
          <ul id="found" role="listbox" aria-label="Results">
            {found.map((e, i) => (
              <li key={e.href} id={`found-${i}`} role="option" aria-selected={i === at} onPointerMove={() => setAt(i)} onClick={() => go(e)}>
                <b>{e.title}</b><small>{e.page}</small>
                <span>{around(e.text, words[0])}</span>
              </li>
            ))}
          </ul>
          {failed && <p>The search index didn't load. Close this and open it again to retry.</p>}
          {!failed && words.length > 0 && entries && !found.length && <p>Nothing mentions “{query}”. Try a shorter word.</p>}
        </div>
      </dialog>
    </>
  );
}
