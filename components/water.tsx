"use client";

import { useEffect, useRef } from "react";
import { Seal } from "./seal";

const STEP = 14; // px between two points of the surface

// the surface is a row of springs that pull on their neighbours. the pointer pushes them, the seal floats on them
export function Water() {
  const box = useRef<HTMLDivElement>(null);
  const front = useRef<SVGPathElement>(null);
  const back = useRef<SVGPathElement>(null);
  const seal = useRef<HTMLButtonElement>(null);
  const dive = useRef(() => {});

  useEffect(() => {
    const el = box.current!;
    const button = seal.current!;
    // react empties the refs before it stops the effect, and a frame can still run in between
    const near = front.current!, far = back.current!;
    const gaze = button.querySelector<SVGGElement>("[data-gaze]")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0, height = 0, level = 0, sealX = 0;
    let y = new Float32Array(0), v = new Float32Array(0);
    let sealY = 0, sealV = 0, tilt = 0, under = 0;
    let look = { x: 0, y: 0 }, target = { x: 0, y: 0 };
    let last: { x: number; y: number } | null = null;
    let frame = 0, before = 0, visible = true;

    const push = (x: number, force: number, reach: number) => {
      const middle = x / STEP;
      for (let i = Math.max(0, Math.floor(middle - reach)); i < Math.min(v.length, middle + reach); i++) {
        v[i] += force * Math.exp(-(((i - middle) / reach) ** 2) * 4);
      }
    };

    const swell = (x: number, t: number) =>
      Math.sin(x * 0.006 + t * 0.9) * 7 + Math.sin(x * 0.013 - t * 1.3) * 4;

    const line = (rise: number, at: (i: number) => number) => {
      let d = `M0 ${height}L0 ${at(0) + rise}`;
      for (let i = 1; i < y.length; i++) d += `L${i * STEP} ${(at(i) + rise).toFixed(1)}`;
      return `${d}L${width} ${height}Z`;
    };

    const draw = (t: number) => {
      const surface = (i: number) => level + y[i] + swell(i * STEP, t);
      near.setAttribute("d", line(0, surface));
      far.setAttribute("d", line(-16, (i) => level + y[i] * 0.4 + swell(i * STEP + 400, t * 0.7) * 1.4));
      const s = Math.min(y.length - 4, Math.max(3, Math.round(sealX / STEP)));
      const slope = (surface(s + 3) - surface(s - 3)) / (6 * STEP);
      tilt += (slope * 32 - tilt) * 0.08;
      button.style.transform = `translate(${sealX}px, ${surface(s) + sealY}px) rotate(${tilt.toFixed(2)}deg)`;
      look.x += (target.x - look.x) * 0.15;
      look.y += (target.y - look.y) * 0.15;
      gaze.setAttribute("transform", `translate(${look.x.toFixed(2)} ${look.y.toFixed(2)})`);
    };

    const tick = (now: number) => {
      const t = now / 1000;
      // a fixed step, so the water moves the same on a 60 and a 240 hz screen
      let left = Math.min(now - before, 50);
      before = now;
      for (; left > 0; left -= 8) {
        for (let i = 0; i < v.length; i++) {
          const a = y[Math.max(0, i - 1)], b = y[Math.min(y.length - 1, i + 1)];
          v[i] = (v[i] + (a + b - 2 * y[i]) * 0.14 - y[i] * 0.006) * 0.985;
        }
        for (let i = 0; i < y.length; i++) y[i] += v[i];
        const goal = under > now ? button.offsetHeight * 0.9 : 0;
        sealV = (sealV + (goal - sealY) * 0.006) * 0.93;
        const was = sealY;
        sealY += sealV;
        if (was > 60 && sealY <= 60) push(sealX, -5, 9);
      }
      draw(t);
      frame = visible ? requestAnimationFrame(tick) : 0;
    };

    const size = () => {
      if (!el.clientWidth) return;
      width = el.clientWidth;
      height = el.clientHeight;
      const narrow = width < 860;
      level = narrow ? height - 120 : height * 0.75;
      sealX = narrow ? width * 0.56 : Math.min(width * 0.75, width / 2 + 420);
      y = new Float32Array(Math.ceil(width / STEP) + 2);
      v = new Float32Array(y.length);
      draw(before / 1000);
    };

    const move = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left, py = e.clientY - rect.top;
      const away = { x: x - sealX, y: py - (level - 70) };
      const far = Math.hypot(away.x, away.y) || 1;
      const reach = Math.min(1, far / 260) * 7;
      target = { x: (away.x / far) * reach, y: (away.y / far) * reach };
      if (last && Math.abs(py - level) < 90) {
        const speed = Math.hypot(x - last.x, py - last.y);
        push(x, Math.max(-3, Math.min(3, (py - last.y) * 0.05 + speed * 0.018)), 4);
      }
      last = { x, y: py };
    };

    dive.current = () => {
      if (still) return;
      under = performance.now() + 1100;
      push(sealX, 7, 10);
    };

    const watch = new ResizeObserver(size);
    watch.observe(el);
    size();
    el.dataset.ready = "";
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame && !still) {
        before = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    if (!still) {
      seen.observe(el);
      addEventListener("pointermove", move, { passive: true });
    }
    return () => {
      cancelAnimationFrame(frame);
      visible = false;
      watch.disconnect();
      seen.disconnect();
      removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <div className="water" ref={box}>
      <svg className="wave" aria-hidden="true"><path ref={back} className="wave-back" /></svg>
      <button ref={seal} className="floater" onClick={() => dive.current()} aria-label="Make the seal dive">
        <Seal />
      </button>
      <svg className="wave wave-over" aria-hidden="true"><path ref={front} className="wave-front" /></svg>
    </div>
  );
}
