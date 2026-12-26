import type { Metadata } from "next";
import Link from "next/link";
import { Command } from "@/components/copy";
import { latestTag } from "@/lib/docs";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Install" };

export default async function Install() {
  const tag = await latestTag();
  const releases = "https://github.com/nili-lang/nili/releases";
  return (
    <div className="contents install">
      <h1>Install Nili {tag}</h1>
      <p>One command, one file. It needs no C compiler and no LLVM.</p>

      <h2>Linux and macOS</h2>
      <Command text="curl -fsSL https://www.nili-lang.org/install.sh | sh" />
      <p>
        This puts <code>nili</code> into <code>~/.local/bin</code> and adds that to your <code>PATH</code> if it isn&apos;t
        there yet. It runs on Linux with x86_64 or ARM and on Macs with Apple silicon.
      </p>

      <h2>Windows</h2>
      <Command text="irm https://www.nili-lang.org/install.ps1 | iex" />
      <p>
        Type this into PowerShell. It puts <code>nili.exe</code> into <code>%LOCALAPPDATA%\Programs\nili</code> and adds
        that to your <code>PATH</code>.
      </p>

      <h2>Check that it works</h2>
      <Command text="nili new hello" />
      <p>
        That makes a small project. Go into <code>hello</code> and type <code>nili run</code>. After that,{" "}
        <Link href="/book/getting-started">write your first program</Link>.
      </p>

      <h2>Your editor</h2>
      <p>
        In VS Code, search for <code>nili</code> in the extensions, or get it from the{" "}
        <a href="https://marketplace.visualstudio.com/items?itemName=nili-lang.nili">marketplace</a>. It colors the code, shows
        errors as you type and has a run button. For Neovim and others,{" "}
        <Link href="/docs/the-compiler">see how to set them up</Link>.
      </p>

      <h2>Update or remove it</h2>
      <p>
        The same command updates Nili to the newest release. To remove it, delete the one file it installed.
      </p>

      <h2>Without the script</h2>
      <p>
        You can read it first: <a href="/install.sh">install.sh</a> and <a href="/install.ps1">install.ps1</a>. Set{" "}
        <code>NILI_INSTALL</code> to choose another folder and <code>NILI_VERSION</code> to choose another release. The
        archives it downloads are on the <a href={releases}>releases page</a>, and for other systems you can{" "}
        <a href="https://github.com/nili-lang/nili/blob/main/docs/building.md">build Nili from source</a>.
      </p>
    </div>
  );
}
