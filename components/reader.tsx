import Link from "next/link";
import { latestTag, renderPage, type Page } from "@/lib/docs";

export async function Reader({ pages, page, name }: { pages: Page[]; page: Page; name: string }) {
  const [html, tag] = await Promise.all([renderPage(page), latestTag()]);
  const i = pages.indexOf(page);
  const list = (
    <ol>
      {pages.map((p) => (
        <li key={p.slug}><Link href={p.href} aria-current={p === page ? "page" : undefined}>{p.title}</Link></li>
      ))}
    </ol>
  );
  return (
    <div className="reader">
      <nav className="side" aria-label={name}>
        <p>{name}<span>{tag}</span></p>
        {list}
      </nav>
      <details className="side-small"><summary>{name}: {page.title}</summary><nav aria-label={`${name} pages`}>{list}</nav></details>
      <article className="prose">
        <h1>{page.title}</h1>
        <div dangerouslySetInnerHTML={{ __html: html }} />
        <nav className="around" aria-label="Next and previous">
          {pages[i - 1] && <Link href={pages[i - 1].href}><small>Previous</small>{pages[i - 1].title}</Link>}
          {pages[i + 1] && <Link className="next" href={pages[i + 1].href}><small>Next</small>{pages[i + 1].title}</Link>}
        </nav>
        <p className="edit"><a href={`https://github.com/nili-lang/nili/blob/main/${page.source}`}>Improve this page on GitHub</a></p>
      </article>
    </div>
  );
}
