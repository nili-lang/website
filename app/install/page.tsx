import type { Metadata } from "next";
import Link from "next/link";
import { Command } from "@/components/copy";
import { latestTag } from "@/lib/docs";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Install" };

export default async function Install() {
  const tag = await latestTag();
  const file = (system: string) => `https://github.com/nili-lang/nili/releases/download/${tag}/nili-${tag}-${system}`;
  const unix = (system: string) =>
    `mkdir -p ~/.local/bin && curl -fsSL ${file(system)}.tar.gz | tar xz -C ~/.local/bin --strip-components 1`;
  return (
    <div className="contents install">
      <h1>Install Nili {tag}</h1>
      <p>Nili is one file. It needs no C compiler and no LLVM, only a place on your <code>PATH</code>.</p>

      <h2>Linux, x86_64</h2>
      <Command text={unix("linux-x86_64")} />
      <h2>macOS, Apple silicon</h2>
      <Command text={unix("macos-arm64")} />
      <p>Both put <code>nili</code> into <code>~/.local/bin</code>. Add that to your <code>PATH</code> if it isn&apos;t there yet.</p>
      <h2>Windows, x86_64</h2>
      <p>
        Download <a href={`${file("windows-x86_64")}.zip`}>nili-{tag}-windows-x86_64.zip</a>, unpack it and put the
        folder with <code>nili.exe</code> on your <code>PATH</code>.
      </p>
      <h2>Anything else</h2>
      <p>
        <a href="https://github.com/nili-lang/nili#build-from-source">Build it from source</a> with clang and LLVM.
        Checksums and older versions are on the <a href="https://github.com/nili-lang/nili/releases">releases page</a>.
      </p>

      <h2>Check that it works</h2>
      <Command text={`echo 'func main() { print("hello"); }' > hello.nili && nili run hello.nili`} />
      <p>
        Next, <Link href="/book/getting-started">write your first program</Link> or{" "}
        <Link href="/docs/the-compiler">set up your editor</Link>.
      </p>
    </div>
  );
}
