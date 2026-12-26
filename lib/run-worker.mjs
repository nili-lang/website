// builds and runs one program, away from the server's own thread so that it can be stopped
import { parentPort, workerData } from "node:worker_threads";
import { run } from "../public/play/nili.mjs";

const { compiler, code } = workerData;
const PAGES = 2048; // 128 MB

// the module with a limit on its memory, it comes without one
function limited(bytes) {
  const number = at => {
    let value = 0, shift = 0, byte;
    do {
      byte = bytes[at++];
      value += (byte & 127) * 2 ** shift;
      shift += 7;
    } while (byte & 128);
    return [value, at];
  };
  const leb = n => (n < 128 ? [n] : [(n & 127) | 128, ...leb(Math.floor(n / 128))]);
  for (let at = 8; at < bytes.length;) {
    const [size, body] = number(at + 1);
    if (bytes[at] === 5) {
      const [least] = number(body + 2);
      if (least > PAGES) throw new Error("the program needs too much memory");
      const memory = [1, 1, ...leb(least), ...leb(PAGES)];
      return Buffer.concat([bytes.subarray(0, at), Buffer.from([5, ...leb(memory.length), ...memory]), bytes.subarray(body + size)]);
    }
    at = body + size;
  }
  throw new Error("the program has no memory");
}

const write = (_, bytes) => parentPort.postMessage({ text: Buffer.from(bytes) });
const files = new Map([["main.nili", new TextEncoder().encode(code)]]);
if (await run(compiler, { args: ["nili", "build", "main.nili", "-o", "main.wasm", "-O1"], files, write })) {
  parentPort.postMessage({ end: "error" });
} else {
  parentPort.postMessage({ built: true });
  const program = await WebAssembly.compile(limited(files.get("main.wasm")));
  const exit = await run(program, { args: ["main"], write });
  parentPort.postMessage({ end: exit ? "failed" : "ok", exit });
}
