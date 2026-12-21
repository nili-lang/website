import type { Metadata } from "next";
import { Contents } from "@/components/contents";
import { bookPages } from "@/lib/docs";

export const revalidate = 3600;
export const metadata: Metadata = { title: "The Nili book" };

export default async function Book() {
  return (
    <Contents title="The Nili book" pages={await bookPages()} numbered>
      From the first program to a kernel. Each chapter only uses what came before it, and every program in it is
      built and run by the compiler&apos;s own tests.
    </Contents>
  );
}
