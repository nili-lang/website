import type { Metadata } from "next";
import { Command } from "@/components/copy";
import { escape, highlightNili } from "@/lib/highlight";
import { packages } from "@/lib/packages";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Packages",
  description: "Libraries for Nili that you can add to a project with one command.",
};

export default async function Packages() {
  const all = await packages();
  return (
    <div className="contents install packages">
      <h1>Packages</h1>
      <p>
        Libraries for what the standard library doesn&apos;t do. One command puts one into your project, the code comes from
        its own repo.
      </p>

      {all.map((p) => (
        <section key={p.name} id={p.name}>
          <div>
            <h2>{p.name}</h2>
            <p>{p.about}.</p>
            <Command text={`nili add ${p.name}`} />
            {p.setup && (
              <>
                <p>
                  It also needs this in your <code>nili.toml</code>, above <code>[packages]</code>:
                </p>
                <pre><code dangerouslySetInnerHTML={{ __html: escape(p.setup) }} /></pre>
              </>
            )}
            <p>
              Version {p.version.replace(/^v/, "")} by {p.owner}, {p.license} license. <a href={p.url}>Read how to use it</a>
            </p>
          </div>
          {p.example && <pre tabIndex={0}><code dangerouslySetInnerHTML={{ __html: highlightNili(p.example) }} /></pre>}
        </section>
      ))}

      <h2>Use one</h2>
      <p>
        Type <code>nili add</code> in the folder of your project, the one with <code>nili.toml</code> in it. No project yet?{" "}
        <code>nili new hello</code> makes one. Then <code>import sqlite;</code> at the top of your program brings it in.{" "}
        <code>nili search</code> lists the packages in the terminal.
      </p>
      <p>
        Somebody looks at every version before it is listed here, but nobody promises that it is safe.{" "}
        <code>nili caps main.nili</code> shows what your program can touch with its packages in it, like files or the network.
      </p>

      <h2>Publish yours</h2>
      <p>
        Put your <code>.nili</code> files into a public git repo with a license, tag a version, and open a pull request with
        one small file about it. <a href="https://github.com/nili-lang/packages#add-yours">The steps are in the package list</a>.
      </p>
    </div>
  );
}
