"use client";

import { useEffect, useRef, useState } from "react";
import { highlightNili, highlightOutput } from "@/lib/highlight";
import { EXAMPLES } from "@/lib/play";

const LIMIT = 200_000; // more output than this makes the page slow

async function through(bytes: Uint8Array<ArrayBuffer>, stream: GenericTransformStream) {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
}

async function pack(text: string) {
  const bytes = await through(new TextEncoder().encode(text), new CompressionStream("deflate-raw"));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function unpack(hash: string) {
  const bytes = Uint8Array.from(atob(hash.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  return new TextDecoder().decode(await through(bytes, new DecompressionStream("deflate-raw")));
}

type State = "loading" | "ready" | "building" | "running" | "broken";

export function Playground() {
  const [code, setCode] = useState(EXAMPLES[0].code);
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [state, setState] = useState<State>("loading");
  const [status, setStatus] = useState("Loading the compiler, 0.7 MB");
  const [shared, setShared] = useState("");
  const worker = useRef<Worker>(null);
  const compiler = useRef<WebAssembly.Module>(undefined);
  const editor = useRef<HTMLTextAreaElement>(null);
  const colors = useRef<HTMLPreElement>(null);
  const result = useRef<HTMLDivElement>(null);

  function start() {
    let built = 0;
    let shown = 0;
    const w = new Worker("/play/worker.js", { type: "module" });
    w.onmessage = ({ data }) => {
      if (data.compiler) {
        if (!compiler.current) setStatus("");
        compiler.current = data.compiler;
        setState("ready");
      } else if (data.text) {
        if (shown < LIMIT) setOutput((o) => o + data.text.slice(0, LIMIT - shown));
        shown += data.text.length;
      } else if (data.built) {
        built = data.built;
        setState("running");
        setStatus(`Built in ${Math.round(built)} ms, running`);
      } else {
        if (data.broken) setStatus(compiler.current ? data.broken : "The compiler could not be loaded. Reload the page to try again.");
        else if (data.failed) setStatus("It did not build");
        else setStatus(`Built in ${Math.round(built)} ms, ran in ${Math.max(1, Math.round(data.ran))} ms, exit code ${data.exit}${shown > LIMIT ? ", only the first part of the output is shown" : ""}`);
        setState(compiler.current ? "ready" : "broken");
        shown = 0;
      }
    };
    w.onerror = () => {
      setStatus("This browser cannot run the compiler. A current Chrome, Firefox or Safari can.");
      setState("broken");
    };
    w.postMessage({ compiler: compiler.current });
    worker.current = w;
  }

  useEffect(() => {
    start();
    if (location.hash.length > 1) {
      unpack(location.hash.slice(1)).then(setCode, () => setStatus("The code in this link is damaged"));
    }
    return () => worker.current?.terminate();
  }, []);

  const busy = state === "building" || state === "running";

  function run() {
    if (state !== "ready") return;
    setOutput("");
    setStatus("Building");
    setState("building");
    worker.current?.postMessage({ code, input });
    // on a phone the output is under the editor
    if (matchMedia("(max-width: 60rem)").matches) result.current?.scrollIntoView({ block: "nearest" });
  }

  function stop() {
    worker.current?.terminate();
    setState("loading");
    setStatus("Stopped");
    start();
  }

  async function share() {
    history.replaceState(null, "", `#${await pack(code)}`);
    try {
      await navigator.clipboard.writeText(location.href);
      setShared("Link copied");
    } catch {
      setShared("The link is in the address bar");
    }
    setTimeout(() => setShared(""), 2500);
  }

  function keys(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    const at = e.currentTarget;
    // through the browser, so ctrl+z still works
    const type = (text: string) => {
      e.preventDefault();
      document.execCommand("insertText", false, text);
    };
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      run();
    } else if (e.key === "Tab" && !e.shiftKey && !e.ctrlKey && !e.altKey) {
      type("    ");
    } else if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      const line = at.value.slice(0, at.selectionStart).split("\n").pop()!;
      type("\n" + line.match(/^ */)![0] + (line.endsWith("{") ? "    " : ""));
    } else if (e.key === "Escape") {
      at.blur();
    }
  }

  return (
    <div className="playground">
      <div className="bar">
        <label>
          <span>Example</span>
          <select
            defaultValue=""
            onChange={(e) => {
              const example = EXAMPLES[Number(e.target.value)];
              setCode(example.code);
              setInput(example.input ?? "");
              history.replaceState(null, "", location.pathname);
              editor.current?.scrollTo(0, 0);
              e.target.value = "";
            }}
          >
            <option value="" disabled>Choose one</option>
            {EXAMPLES.map((e, i) => <option key={e.name} value={i}>{e.name}</option>)}
          </select>
        </label>
        <span className="shared" role="status">{shared}</span>
        <button className="quiet" onClick={share}>Share</button>
        {busy ? (
          <button className="button" onClick={stop}>Stop</button>
        ) : (
          <button className="button" onClick={run} disabled={state !== "ready"} title="Ctrl+Enter">Run</button>
        )}
      </div>

      <div className="editor">
        <pre ref={colors} aria-hidden="true"><code dangerouslySetInnerHTML={{ __html: highlightNili(code) + "\n" }} /></pre>
        <textarea
          ref={editor}
          aria-label="Your program"
          aria-describedby="editor-keys"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={keys}
          onScroll={(e) => colors.current?.scrollTo(e.currentTarget.scrollLeft, e.currentTarget.scrollTop)}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          wrap="off"
        />
      </div>

      <div className="result" ref={result}>
        <p className="status" role="status">{status || "Press Run or Ctrl+Enter"}</p>
        <pre className="terminal" tabIndex={0} aria-label="Output"><code dangerouslySetInnerHTML={{ __html: highlightOutput(output) }} /></pre>
        <label className="input">
          Input for <code>read_line</code>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={3} spellCheck={false} />
        </label>
      </div>
      <p id="editor-keys" className="note">Tab indents, Escape leaves the editor.</p>
    </div>
  );
}
