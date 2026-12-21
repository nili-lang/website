"use client";

import { useEffect, useRef } from "react";

// the seal again, at the bottom, where only the glint in its eyes is left of the light
export function DeepEyes() {
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = (e: PointerEvent) => {
      const r = svg.current!.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
      const far = Math.hypot(x, y) || 1, reach = Math.min(1, far / 260) * 8;
      svg.current!.style.setProperty("--x", `${(x / far) * reach}px`);
      svg.current!.style.setProperty("--y", `${(y / far) * reach}px`);
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);
  return (
    <svg ref={svg} className="deep-eyes" viewBox="-130 -140 260 230" aria-hidden="true">
      <path d="M0-138C-78-138-124-82-124-8C-124 40-118 62-116 90H116C118 62 124 40 124-8C124-82 78-138 0-138Z" />
      <g fill="#fff">
        <circle cx="-54" cy="-18" r="8.5" /><circle cx="70" cy="-18" r="8.5" />
        <circle cx="-69" cy="3" r="4" /><circle cx="55" cy="3" r="4" />
      </g>
    </svg>
  );
}
