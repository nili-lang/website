import { text } from "./docs";

const LIST = "https://raw.githubusercontent.com/nili-lang/packages/main";

export type Package = {
  name: string;
  about: string;
  url: string;
  owner: string;
  license: string;
  version: string;
  setup?: string;
  example?: string;
};

// the same files nili add and nili search read, so a new package is here within the hour
export async function packages(): Promise<Package[]> {
  const list = await text(`${LIST}/list.txt`);
  const names = [...list.matchAll(/^([a-z]\w*) /gm)].map((m) => m[1]);
  return Promise.all(names.map(one));
}

async function one(name: string): Promise<Package> {
  const toml = await text(`${LIST}/packages/${name}.toml`);
  const get = (key: string) => toml.match(new RegExp(`^${key} = "(.*)"$`, "m"))?.[1] ?? "";
  const url = get("url");
  const repo = url.match(/^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?$/);
  // the readme of the commit somebody looked at, not of whatever is there today
  const readme = repo
    ? await text(`https://raw.githubusercontent.com/${repo[1]}/${repo[2]}/${get("commit")}/README.md`).catch(() => "")
    : "";
  const block = (lang: string) => readme.match(new RegExp("^```" + lang + "\\n([^]*?)^```", "m"))?.[1].trimEnd();
  const example = block("nili");
  return {
    name,
    about: get("about"),
    url,
    owner: repo?.[1] ?? "",
    license: get("license"),
    version: get("version"),
    setup: block("toml"),
    // some show an older name or something that isn't a program
    example: example && new RegExp(`^import ${name}\\b`, "m").test(example) ? example : undefined,
  };
}
