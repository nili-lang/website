import { Marked } from "marked";
import { escape, highlightBlock } from "./highlight";

const REPO = "https://github.com/nili-lang/nili";
const RAW = "https://raw.githubusercontent.com/nili-lang/nili";
const HOUR = { next: { revalidate: 3600 } };

export type Page = { slug: string; title: string; href: string; source: string; markdown: string };

export async function text(url: string): Promise<string> {
  const res = await fetch(url, HOUR);
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res.text();
}

// releases/latest redirects to the newest tag. the api would say it too, but it limits the shared addresses vercel builds from
export async function latestTag(): Promise<string> {
  const res = await fetch(`${REPO}/releases/latest`, { method: "HEAD", redirect: "manual", ...HOUR });
  const tag = res.headers.get("location")?.match(/\/tag\/(v[\d.]+)$/)?.[1];
  if (!tag) throw new Error(`no release in the redirect of ${REPO}/releases/latest`);
  return tag;
}

export const slugify = (title: string) =>
  title.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, "").trim().replace(/\s/g, "-");

// the guide is one long file, each ## of it is a page here
export async function guidePages(): Promise<Page[]> {
  const tag = await latestTag();
  const [why, language] = await Promise.all([
    text(`${RAW}/${tag}/docs/why.md`),
    text(`${RAW}/${tag}/docs/language.md`),
  ]);
  const sections = language.split(/^## /m).slice(1).map((part) => {
    const end = part.indexOf("\n");
    const title = part.slice(0, end).trim();
    const slug = slugify(title);
    return { slug, title, href: `/docs/${slug}`, source: "docs/language.md", markdown: part.slice(end) };
  });
  return [
    { slug: "why", title: "Why Nili", href: "/docs/why", source: "docs/why.md", markdown: why.replace(/^# .*\n/, "") },
    ...sections,
  ];
}

export async function bookPages(): Promise<Page[]> {
  const tag = await latestTag();
  const index = await text(`${RAW}/${tag}/docs/book/README.md`);
  const chapters = [...index.matchAll(/^\d+\. \[(.+?)\]\((\d+-(.+?)\.md)\)/gm)];
  return Promise.all(
    chapters.map(async ([, title, file, slug]) => ({
      slug,
      title,
      href: `/book/${slug}`,
      source: `docs/book/${file}`,
      markdown: (await text(`${RAW}/${tag}/docs/book/${file}`)).replace(/^# .*\n/, ""),
    })),
  );
}

const headings = (markdown: string) =>
  [...markdown.replace(/^```[\s\S]*?^```/gm, "").matchAll(/^#{2,4} (.+)$/gm)].map((m) => m[1].replace(/`/g, ""));

// links in the docs point at files of the repo, the ones that are pages here should stay here
function resolve(href: string, page: Page, guide: Page[], tag: string): string {
  if (/^[a-z]+:/.test(href)) return href;
  const url = new URL(href, `https://repo/${page.source}`);
  const path = url.pathname.slice(1);
  const anchor = url.hash.slice(1);
  if (path === "docs/why.md") return `/docs/why${url.hash}`;
  if (path === "docs/language.md") {
    if (!anchor) return "/docs";
    const top = guide.find((p) => p.slug === anchor);
    if (top) return top.href;
    const holder = guide.find((p) => headings(p.markdown).some((h) => slugify(h) === anchor));
    return holder ? `${holder.href}#${anchor}` : "/docs";
  }
  if (path === "docs/book/README.md") return "/book";
  const chapter = path.match(/^docs\/book\/\d+-(.+)\.md$/);
  if (chapter) return `/book/${chapter[1]}${url.hash}`;
  return `${REPO}/tree/${tag}/${path}${url.hash}`;
}

export async function renderPage(page: Page): Promise<string> {
  const [guide, tag] = await Promise.all([guidePages(), latestTag()]);
  const marked = new Marked({
    renderer: {
      heading({ tokens, depth, text }) {
        const id = slugify(text.replace(/`/g, ""));
        return `<h${depth} id="${id}"><a href="#${id}">${this.parser.parseInline(tokens)}</a></h${depth}>\n`;
      },
      link({ href, text, tokens }) {
        const names: Record<string, string> = { "why.md": "Why Nili", "language.md": "The language guide" };
        const label = names[text] ?? this.parser.parseInline(tokens);
        return `<a href="${escape(resolve(href, page, guide, tag))}">${label}</a>`;
      },
      code({ text, lang }) {
        return `<pre tabindex="0"><code>${highlightBlock(text, lang)}</code></pre>\n`;
      },
      table(token) {
        const row = (cells: typeof token.header, tag: string) =>
          `<tr>${cells.map((c) => `<${tag}>${this.parser.parseInline(c.tokens)}</${tag}>`).join("")}</tr>`;
        return `<div class="table" tabindex="0"><table><thead>${row(token.header, "th")}</thead><tbody>${token.rows
          .map((r) => row(r, "td"))
          .join("")}</tbody></table></div>\n`;
      },
    },
  });
  return marked.parse(page.markdown) as string;
}

export type Entry = { title: string; page: string; href: string; text: string };

// one entry for each heading, with the words under it
export async function searchEntries(): Promise<Entry[]> {
  const [guide, book] = await Promise.all([guidePages(), bookPages()]);
  return [...guide, ...book].flatMap((page) => {
    const where = page.href.startsWith("/book") ? "Book" : "Guide";
    const parts = page.markdown.split(/^(?=#{2,4} )/m);
    return parts.map((part, i) => {
      const own = i > 0 || /^#{2,4} /.test(part);
      const title = own ? part.slice(0, part.indexOf("\n")).replace(/^#+ |`/g, "") : page.title;
      const body = (own ? part.slice(part.indexOf("\n")) : part).replace(/^```.*$/gm, "").replace(/[`*#|]|\]\(.*?\)|\[/g, "").replace(/\s+/g, " ").trim();
      return {
        title,
        page: own ? `${where}, ${page.title}` : where,
        href: own ? `${page.href}#${slugify(title)}` : page.href,
        text: body,
      };
    });
  });
}
