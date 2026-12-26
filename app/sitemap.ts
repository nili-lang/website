import type { MetadataRoute } from "next";
import { bookPages, guidePages } from "@/lib/docs";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = [...(await guidePages()), ...(await bookPages())].map((p) => p.href);
  return ["", "/docs", "/book", "/packages", "/install", "/play", ...pages].map((path) => ({ url: `https://www.nili-lang.org${path}` }));
}
