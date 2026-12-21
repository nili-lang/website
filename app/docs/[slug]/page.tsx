import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Reader } from "@/components/reader";
import { guidePages } from "@/lib/docs";

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = async () => (await guidePages()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: (await guidePages()).find((p) => p.slug === slug)?.title };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const pages = await guidePages();
  const page = pages.find((p) => p.slug === slug);
  if (!page) notFound();
  return <Reader pages={pages} page={page} name="Language guide" />;
}
