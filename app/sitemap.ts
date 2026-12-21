import type { MetadataRoute } from "next";
import { bookPages, guidePages } from "@/lib/docs";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "localhost:3000";
  const pages = [...(await guidePages()), ...(await bookPages())].map((p) => p.href);
  return ["", "/docs", "/book", "/install", ...pages].map((path) => ({ url: `https://${host}${path}` }));
}
