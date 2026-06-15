import { useEffect, useRef, useState } from "react";

/**
 * Cursor trail: a stream of fading gradient dots that follow the mouse,
 * plus a crisp dot at the cursor tip that pulses on interactive elements.
 */
export function CursorGlow() {
  const dotRef = useRef<HTMLDivElement>(null);
  const trailRefs = useRef<HTMLDivElement[]>([]);
  const [enabled, setEnabled] = useState(false);
  const pos = useRef({ x: -100, y: -100 });
  const trail = useRef<{ x: number; y: number }[]>([]);
  const hover = useRef(false);
  const TRAIL = 14;

  useEffect(() => {
    if (window.matchMedia("(hover: none)").matches) return;
    setEnabled(true);

    for (let i = 0; i < TRAIL; i++) trail.current.push({ x: -100, y: -100 });

    const onMove = (e: MouseEvent) => {
      pos.current.x = e.clientX;
      pos.current.y = e.clientY;
      const t = e.target as HTMLElement | null;
      hover.current = !!t?.closest("a,button,[role='button'],input,textarea,select,label");
    };
    window.addEventListener("mousemove", onMove);

    let raf = 0;
    const tick = () => {
      // Lead point chases cursor
      const lead = trail.current[0];
      lead.x += (pos.current.x - lead.x) * 0.35;
      lead.y += (pos.current.y - lead.y) * 0.35;
      // Each follower eases toward the one ahead — spring chain
      for (let i = 1; i < TRAIL; i++) {
        const prev = trail.current[i - 1];
        const cur = trail.current[i];
        cur.x += (prev.x - cur.x) * 0.32;
        cur.y += (prev.y - cur.y) * 0.32;
      }

      for (let i = 0; i < TRAIL; i++) {
        const el = trailRefs.current[i];
        if (!el) continue;
        const p = trail.current[i];
        const scale = (1 - i / TRAIL) * (hover.current ? 1.4 : 1);
        const size = 14;
        el.style.transform = `translate3d(${p.x - size / 2}px, ${p.y - size / 2}px, 0) scale(${scale})`;
        el.style.opacity = `${(1 - i / TRAIL) * 0.85}`;
      }

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.current.x - 4}px, ${pos.current.y - 4}px, 0) scale(${hover.current ? 2.2 : 1})`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      {Array.from({ length: TRAIL }).map((_, i) => (
        <div
          key={i}
          ref={el => { if (el) trailRefs.current[i] = el; }}
          aria-hidden
          className="pointer-events-none fixed left-0 top-0 z-[100] h-3.5 w-3.5 rounded-full mix-blend-screen"
          style={{
            background: `radial-gradient(circle, oklch(${0.78 - i * 0.02} 0.22 ${265 + i * 4}) 0%, transparent 70%)`,
            filter: "blur(2px)",
            willChange: "transform, opacity",
          }}
        />
      ))}
      <div
        ref={dotRef}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[101] h-2 w-2 rounded-full bg-white transition-[scale] duration-200"
        style={{ willChange: "transform", boxShadow: "0 0 12px oklch(0.7 0.22 280)" }}
      />
    </>
  );
}
