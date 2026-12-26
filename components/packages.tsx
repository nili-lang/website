"use client";

import Link from "next/link";
import { useState } from "react";
import type { Package } from "@/lib/packages";

export function PackageList({ all }: { all: Pick<Package, "name" | "about" | "owner" | "version">[] }) {
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const rank = (name: string) => (words.length && name.startsWith(words[0]) ? 0 : words.length && name.includes(words[0]) ? 1 : 2);
  const found = all
    .filter((p) => words.every((w) => `${p.name} ${p.about} ${p.owner}`.toLowerCase().includes(w)))
    .sort((a, b) => rank(a.name) - rank(b.name));
  return (
    <>
      <div className="find">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search packages"
          aria-label="Search packages"
          autoComplete="off"
          spellCheck={false}
        />
        <p role="status">{found.length === 1 ? "1 package" : `${found.length} packages`}</p>
      </div>
      {found.length ? (
        <ul className="grid">
          {found.map((p) => (
            <li key={p.name}>
              <Link href={`/packages/${p.name}`} prefetch={false}>
                <strong>{p.name}</strong>
                <span>{p.about}</span>
                <small>
                  {p.owner} <span>{p.version}</span>
                </small>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="nothing">
          Nothing for “{query}” yet. <a href="https://github.com/nili-lang/packages#add-yours">You could be the one who writes it</a>.
        </p>
      )}
    </>
  );
}
