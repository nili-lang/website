import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Reader } from "@/components/reader";
import { bookPages } from "@/lib/docs";

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = async () => (await bookPages()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: (await bookPages()).find((p) => p.slug === slug)?.title };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const pages = await bookPages();
  const page = pages.find((p) => p.slug === slug);
  if (!page) notFound();
  return <Reader pages={pages} page={page} name="The Nili book" />;
}
