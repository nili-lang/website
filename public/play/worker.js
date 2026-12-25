// compiles and runs one program after the other, away from the page so that a loop without end can be stopped
import { run } from "./nili.mjs";

let compiler;

async function start(given) {
  compiler = given ?? (await WebAssembly.compileStreaming(fetch(new URL("nili.wasm", import.meta.url))));
  postMessage({ compiler });
}

// many small prints go to the page together
function writer() {
  const decoder = new TextDecoder();
  let text = "";
  let sent = performance.now();
  const flush = () => {
    if (text) postMessage({ text });
    text = "";
    sent = performance.now();
  };
  const write = (_, bytes) => {
    text += decoder.decode(bytes, { stream: true });
    if (text.length > 16384 || performance.now() - sent > 50) flush();
  };
  return { write, flush };
}

async function build(code, input) {
  const files = new Map([["main.nili", new TextEncoder().encode(code)]]);
  const { write, flush } = writer();
  const before = performance.now();
  const failed = await run(compiler, { args: ["nili", "build", "main.nili", "-o", "main.wasm", "-O1"], files, write });
  flush();
  if (failed) return postMessage({ failed });

  const program = await WebAssembly.compile(files.get("main.wasm"));
  const built = performance.now();
  postMessage({ built: built - before });
  const exit = await run(program, { args: ["main"], stdin: new TextEncoder().encode(input), write });
  flush();
  postMessage({ exit, ran: performance.now() - built });
}

onmessage = async ({ data }) => {
  try {
    if ("code" in data) await build(data.code, data.input);
    else await start(data.compiler);
  } catch (e) {
    postMessage({ broken: String(e?.message ?? e) });
  }
};
