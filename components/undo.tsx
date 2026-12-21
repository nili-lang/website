"use client";

import { useEffect, useRef, useState } from "react";

type Phase = "idle" | "undo" | "add" | "take" | "back" | "done";
const LINE: Record<Phase, number> = { idle: -1, undo: 1, add: 2, take: 3, back: 2, done: 5 };
const SAY: Record<Phase, string> = {
  idle: "",
  undo: "From here on, every change can be taken back.",
  add: "Ada already has the money.",
  take: "Now it has to come from Linus.",
  back: "The ? leaves the block, so Ada's balance goes back.",
  done: "",
};
const START = { ada: 100, linus: 60 };
const MOST = 200;

// runs send() from the program next to it, a line at a time
export function Undo({ lines }: { lines: string[] }) {
  const [amount, setAmount] = useState(80);
  const [balance, setBalance] = useState(START);
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const running = phase !== "idle" && phase !== "done";
  const short = result.startsWith("Err");

  function run() {
    const from = balance;
    const fails = from.linus < amount;
    const steps: [Phase, () => void][] = [
      ["undo", () => {}],
      ["add", () => setBalance({ ...from, ada: from.ada + amount })],
      ["take", () => { if (!fails) setBalance({ ada: from.ada + amount, linus: from.linus - amount }); }],
      ...(fails ? [["back", () => setBalance(from)] as [Phase, () => void]] : []),
      ["done", () => setResult(fails ? 'Err("linus is short")' : `Ok(${amount})`)],
    ];
    setResult("");
    const next = (i: number) => {
      setPhase(steps[i][0]);
      steps[i][1]();
      if (i + 1 < steps.length) timer.current = setTimeout(() => next(i + 1), 1100);
    };
    next(0);
  }

  return (
    <div className="undo" data-phase={phase} data-failed={short || phase === "back"}>
      <pre className="code" tabIndex={0}>
        <code>
          {lines.map((html, i) => (
            <span key={i} className="line" data-on={(LINE[phase] === i && !short) || undefined} dangerouslySetInnerHTML={{ __html: html || " " }} />
          ))}
        </code>
      </pre>

      <div className="ledger">
        {(["ada", "linus"] as const).map((who) => (
          <div key={who} className="account" data-who={who}>
            <span className="who">{who}</span>
            <output className="much">{balance[who]}</output>
            <span className="tank"><span style={{ transform: `scaleX(${Math.min(1, balance[who] / MOST)})` }} /></span>
          </div>
        ))}
        <label className="amount">
          <span>Linus sends Ada {amount}</span>
          <input type="range" min={10} max={100} step={10} value={amount} disabled={running}
            onChange={(e) => { setAmount(+e.target.value); setPhase("idle"); setResult(""); }} />
        </label>
        <div className="go">
          <button className="button" onClick={run} disabled={running}>Send {amount}</button>
          {(balance.ada !== START.ada || balance.linus !== START.linus) && !running && (
            <button className="quiet" onClick={() => { setBalance(START); setPhase("idle"); setResult(""); }}>Start over</button>
          )}
        </div>
        <p className="say" role="status">
          {result ? <code data-err={short || undefined}>{result}</code> : SAY[phase] || (balance.linus < amount ? `Linus only has ${balance.linus}. Send it anyway.` : "Linus can afford this one.")}
        </p>
      </div>
    </div>
  );
}
