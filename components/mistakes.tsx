"use client";

import { useState, type KeyboardEvent } from "react";

export type Mistake = { name: string; about: string; code: string; error: string };

export function Mistakes({ items }: { items: Mistake[] }) {
  const [at, setAt] = useState(0);
  const keys = (e: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (at + step + items.length) % items.length;
    setAt(next);
    document.getElementById(`mistake-${next}`)?.focus();
  };
  return (
    <div className="mistakes">
      <div role="tablist" aria-label="Mistakes" aria-orientation="vertical" onKeyDown={keys}>
        {items.map((m, i) => (
          <button key={m.name} id={`mistake-${i}`} role="tab" aria-selected={i === at} aria-controls="mistake-panel"
            tabIndex={i === at ? 0 : -1} onClick={() => setAt(i)}>
            {m.name}
          </button>
        ))}
      </div>
      {/* every panel is laid out on the same spot, so the page doesn't jump when the tab changes */}
      <div className="panels" id="mistake-panel" role="tabpanel" aria-labelledby={`mistake-${at}`}>
        {items.map((m, i) => (
          <div key={m.name} className="panel" data-on={i === at || undefined} inert={i !== at}>
            <p>{m.about}</p>
            <pre className="code"><code dangerouslySetInnerHTML={{ __html: m.code }} /></pre>
            <pre className="terminal"><code dangerouslySetInnerHTML={{ __html: m.error }} /></pre>
          </div>
        ))}
      </div>
    </div>
  );
}
