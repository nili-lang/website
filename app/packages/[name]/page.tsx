import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Command } from "@/components/copy";
import { escape, highlightNili } from "@/lib/highlight";
import { packages, usage } from "@/lib/packages";

type Props = { params: Promise<{ name: string }> };

export const revalidate = 3600;
export const generateStaticParams = async () => (await packages()).map(({ name }) => ({ name }));

async function find({ params }: Props) {
  const { name } = await params;
  return (await packages()).find((p) => p.name === name) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const p = await find(props);
  return { title: p.name, description: p.about };
}

export default async function PackagePage(props: Props) {
  const p = await find(props);
  const { program, setup, example } = await usage(p);
  const command = p.name.replaceAll("_", "-");
  return (
    <div className="contents install package">
      <p className="back"><Link href="/packages">All packages</Link></p>
      <h1>{p.name}</h1>
      <p>{p.about}.</p>
      <p>
        Version {p.version} by {p.owner}, {p.license} license. <a href={p.url}>Code and how to use it</a>
      </p>

      {program ? (
        <>
          <h2>Install it</h2>
          <Command text={`nili install ${command}`} />
          <p>
            This builds the program on your computer and puts it next to <code>nili</code>. <code>nili uninstall {command}</code>{" "}
            takes it away again.
          </p>
        </>
      ) : (
        <>
          <h2>Add it</h2>
          <Command text={`nili add ${p.name}`} />
          <p>
            Type this in the folder with your <code>nili.toml</code>. <code>nili new hello</code> makes a project if you have none.
          </p>
        </>
      )}
      {setup && (
        <>
          <p>
            It also needs this in <code>nili.toml</code>, above <code>[packages]</code>:
          </p>
          <pre><code dangerouslySetInnerHTML={{ __html: escape(setup) }} /></pre>
        </>
      )}

      {example && (
        <>
          <h2>Use it</h2>
          <pre tabIndex={0}><code dangerouslySetInnerHTML={{ __html: highlightNili(example) }} /></pre>
        </>
      )}

      <h2>Is it safe?</h2>
      <p>
        Somebody looked at this version before it was listed, but nobody promises that it is safe.{" "}
        {program ? (
          <><code>nili install</code> says what it can touch, like files or the network.</>
        ) : (
          <><code>nili caps main.nili</code> shows what your program can touch with it, like files or the network.</>
        )}
      </p>
    </div>
  );
}
