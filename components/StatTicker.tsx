"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import RollingNumber from "./RollingNumber";

export type Stat = { label: string; value: string };

/**
 * A row of figures running past under a centred title, as on ramp.com: label
 * in grey mono caps, figure in a grey chip. The digits spin in the first time
 * the bar is on screen, then roll whenever a figure changes. It slides left
 * frame by frame and eases to a stop on hover. Used by "My 2026 at work"
 * (About) and by the key results at the foot of each case study.
 */
export default function StatTicker({
  title,
  stats,
  ready = true,
}: {
  title: ReactNode;
  stats: Stat[];
  /** false while the figures aren't known yet (shown as they are, no spin) */
  ready?: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const target = useRef(1); // 1 = full speed, 0 = stopped (hover)
  const box = useRef<HTMLDivElement>(null);
  // the digits spin the first time the bar is in the visible part of the screen
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setSeen(true);
        io.disconnect();
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // the ticker, driven frame by frame: it slides left by half its width (one
  // run) every LOOP seconds and wraps; on hover its speed eases to 0, and back
  // to 1 when the pointer leaves, so there's never a jump
  useEffect(() => {
    const el = track.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const LOOP = 55; // s per run
    let x = 0;
    let speed = 1;
    let last = performance.now();
    let raf = 0;
    const frame = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      speed += (target.current - speed) * Math.min(1, dt * 5); // ~0.6 s ease
      const half = el.scrollWidth / 2;
      if (half > 0) {
        x -= (half / LOOP) * speed * dt;
        if (x <= -half) x += half;
        el.style.transform = `translate3d(${x}px, 0, 0)`;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  // one run of figures, repeated so it is wider than the bar on any screen;
  // the track holds the run twice and slides by half, so it loops seamlessly
  const reps = Math.max(2, Math.ceil(8 / stats.length));
  const items = Array.from({ length: reps }, () => stats).flat();
  const run = (hidden?: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((s, i) => (
        <li
          key={i}
          aria-hidden={(!hidden && i >= stats.length) || undefined}
          className="group flex shrink-0 items-center gap-2 border-r border-black/10! px-3"
        >
          {s.label}:
          <span className="rounded-[6px] bg-[var(--ui-chip)] px-[6px] py-[5px] text-[12px] normal-case tracking-normal text-[var(--ui-fg)] tabular-nums transition-colors duration-300 group-hover:bg-[var(--ui-chip-hover)]">
            {ready ? <RollingNumber value={s.value} start={seen} /> : s.value}
          </span>
        </li>
      ))}
    </ul>
  );

  // the title centred above, the figures running past below, fading out at both ends
  return (
    <div
      ref={box}
      className="flex flex-col items-center gap-3 font-mono text-[11px] uppercase leading-none tracking-[0.04em] text-[#999]"
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") target.current = 0;
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") target.current = 1;
      }}
    >
      {/* the label style of "Experience" and "My job as a designer.", but in ink (Liam's call) */}
      <h2 className="ui-haze relative z-10 w-fit text-[12px] leading-[1.3] tracking-[0.08em] text-[var(--ui-fg)]">{title}</h2>
      <div className="relative isolate w-full min-w-0 flex-1 overflow-x-clip">
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[79px] bg-[linear-gradient(to_right,var(--ui-bg)_0%,transparent_71%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 z-20 w-[79px] bg-[linear-gradient(to_right,transparent_0%,var(--ui-bg)_71%)]" />
        <div ref={track} data-ticker className="flex w-max py-1 will-change-transform">
          {run()}
          {run(true)}
        </div>
      </div>
    </div>
  );
}
