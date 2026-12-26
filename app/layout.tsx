import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Parkinsans, Reddit_Mono } from "next/font/google";
import { SealHead } from "@/components/seal";
import { Search } from "@/components/search";
import "./globals.css";

const sans = Parkinsans({ subsets: ["latin", "latin-ext"], variable: "--sans", adjustFontFallback: false });
const mono = Reddit_Mono({ subsets: ["latin", "latin-ext"], variable: "--mono" });

const description =
  "Nili is a small, statically typed language that compiles to native code. Memory safe without a garbage collector and without lifetimes.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.nili-lang.org"),
  title: { default: "Nili, memory safety from a single rule", template: "%s, Nili" },
  description,
  openGraph: { siteName: "Nili", type: "website", description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#DCE4FF" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <a className="skip" href="#content">Skip to the content</a>
        <header className="top">
          <Link href="/" className="brand"><SealHead size={34} />Nili</Link>
          <nav aria-label="Main">
            <Link href="/docs">Guide</Link>
            <Link href="/book">Book</Link>
            <Link href="/play">Play</Link>
            <Link href="/packages">Packages</Link>
            <Link href="/install">Install</Link>
            <a href="https://github.com/nili-lang/nili">GitHub</a>
            <a href="/discord">Discord</a>
          </nav>
          <Search />
        </header>
        <main id="content">{children}</main>
      </body>
    </html>
  );
}
