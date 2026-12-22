"use client";

import { useEffect, useRef } from "react";

// a silent video that only plays while it can be seen
export function Clip({ src, poster, width, height, label }: { src: string; poster: string; width: number; height: number; label: string }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = video.current!;
    const seen = new IntersectionObserver(([e]) => {
      // a browser that saves power may say no, then the controls are still there
      if (e.isIntersecting) el.play().catch(() => {});
      else el.pause();
    }, { threshold: 0.4 });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <video ref={video} className="clip" src={src} poster={poster} width={width} height={height} aria-label={label}
      preload="none" muted loop playsInline controls />
  );
}
