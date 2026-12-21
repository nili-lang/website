import Link from "next/link";
import type { Page } from "@/lib/docs";

export function Contents({ title, pages, numbered, children }: { title: string; pages: Page[]; numbered?: boolean; children: React.ReactNode }) {
  return (
    <div className="contents">
      <h1>{title}</h1>
      <p>{children}</p>
      <ol data-numbered={numbered || undefined}>
        {pages.map((p) => <li key={p.slug}><Link href={p.href}>{p.title}</Link></li>)}
      </ol>
    </div>
  );
}
