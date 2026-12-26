import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Worker } from "node:worker_threads";

export type Ran = { text: string; end: "ok" | "error" | "failed" | "slow" | "long" | "big"; exit?: number };

const at = (...path: string[]) => join(/* turbopackIgnore: true */ process.cwd(), ...path);
let compiler: Promise<WebAssembly.Module> | undefined;

// code without a main is the body of one, unless it has functions or types of its own
export function whole(code: string) {
  if (/^\s*(pub\s+)?(async\s+)?(func|struct|enum|impl|trait|macro)\b/m.test(code)) return code;
  code = code.trim();
  // one line in the chat is easy to leave without its ;
  if (!/[\n;}]$|\n/.test(code)) code += ";";
  const lines = code.split("\n");
  const imports = lines.filter(line => /^\s*import\b/.test(line));
  const rest = lines.filter(line => !/^\s*import\b/.test(line));
  return [...imports, "func main() {", ...rest.map(line => "    " + line), "}", ""].join("\n");
}

export async function runNili(code: string, seconds = 8, most = 20000): Promise<Ran> {
  compiler ??= readFile(at("public/play/nili.wasm")).then(bytes => WebAssembly.compile(bytes));
  const worker = new Worker(at("lib/run-worker.mjs"), {
    workerData: { compiler: await compiler, code },
    env: {},
    resourceLimits: { maxOldGenerationSizeMb: 256 },
  });
  const parts: Uint8Array[] = [];
  let size = 0;
  const ran = await new Promise<Omit<Ran, "text">>(done => {
    const timer = setTimeout(() => done({ end: "slow" }), seconds * 1000);
    // the files it writes are kept in memory too, and no limit of the worker counts those
    const watch = setInterval(() => process.memoryUsage.rss() > 1.2e9 && done({ end: "big" }), 100);
    worker.on("message", m => {
      if (m.text) {
        parts.push(m.text);
        size += m.text.length;
        if (size > most) done({ end: "long" });
      }
      if (m.end) done(m);
    });
    worker.on("error", e => {
      parts.push(Buffer.from(`${e.message}\n`));
      done({ end: "failed" });
    });
    worker.on("exit", () => {
      clearTimeout(timer);
      clearInterval(watch);
      done({ end: "failed" });
    });
  });
  await worker.terminate();
  return { end: ran.end, exit: ran.exit, text: Buffer.concat(parts).toString("utf8").slice(0, most) };
}
