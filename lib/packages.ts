import { text } from "./docs";

const LIST = "https://raw.githubusercontent.com/nili-lang/packages/main";

export type Package = { name: string; about: string; url: string; owner: string; license: string; version: string; commit: string };

// the same files nili add and nili search read, so a new package is here within the hour
export async function packages(): Promise<Package[]> {
  const list = await text(`${LIST}/list.txt`);
  return Promise.all([...list.matchAll(/^([a-z]\w*) /gm)].map((m) => one(m[1])));
}

async function one(name: string): Promise<Package> {
  const toml = await text(`${LIST}/packages/${name}.toml`);
  const get = (key: string) => toml.match(new RegExp(`^${key} = "(.*)"$`, "m"))?.[1] ?? "";
  return {
    name,
    about: get("about"),
    url: get("url"),
    owner: get("url").split("/")[3] ?? "",
    license: get("license"),
    version: get("version").replace(/^v/, ""),
    commit: get("commit"),
  };
}

// whether it is a program to install or a library, then what the readme says to put into nili.toml, and its first program
export async function usage(p: Package): Promise<{ program?: boolean; setup?: string; example?: string }> {
  const repo = p.url.match(/^https:\/\/github\.com\/([\w.-]+\/[\w.-]+?)(?:\.git)?$/)?.[1];
  if (!repo) return {};
  // of the commit somebody looked at, not of whatever is there today
  const file = (name: string) => text(`https://raw.githubusercontent.com/${repo}/${p.commit}/${name}`).catch(() => "");
  const [readme, main, module] = await Promise.all([file("README.md"), file("main.nili"), file(`${p.name}.nili`)]);
  if (main && !module) return { program: true };
  const block = (lang: string) => readme.match(new RegExp("^```" + lang + "\\n([^]*?)^```", "m"))?.[1].trimEnd();
  const example = block("nili");
  // some show an older name or something that isn't a program
  const works = example && new RegExp(`^import ${p.name}\\b`, "m").test(example);
  return { setup: block("toml"), example: works ? example : undefined };
}
