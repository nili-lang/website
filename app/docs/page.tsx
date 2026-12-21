import type { Metadata } from "next";
import { Contents } from "@/components/contents";
import { guidePages } from "@/lib/docs";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Language guide" };

export default async function Guide() {
  return (
    <Contents title="Language guide" pages={await guidePages()}>
      Every rule of the language, one topic a page. If you are new here, <a href="/book">the book</a> goes slower and
      builds things on the way.
    </Contents>
  );
}
