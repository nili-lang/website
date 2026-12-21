import Link from "next/link";

export const metadata = { title: "No such page" };

export default function NotFound() {
  return (
    <div className="contents">
      <h1>There is no page here</h1>
      <p>It may have moved with a new version. Look for it in the <Link href="/docs">guide</Link> or the <Link href="/book">book</Link>, or press / to search.</p>
    </div>
  );
}
