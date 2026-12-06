"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/** A run of text; `strong` runs keep their own colour and don't light up. */
export type LitRun = { text: string; strong?: boolean };

type RGB = [number, number, number];

/**
 * Text whose letters light up near the cursor and fade back once it has
 * passed (the CSS transition gives the trail): `base` at rest, `lit` right
 * under the pointer. Each paragraph is a list of runs. Skipped on touch
 * screens, where there is no cursor.
 */
export default function LitText({
  paragraphs,
  base,
  lit,
  strongColor,
  radius = 46,
  as: Tag = "div",
  className,
  paragraphClassName,
  style,
  trail,
  appear = false,
}: {
  paragraphs: LitRun[][];
  base: RGB;
  lit: RGB;
  /** colour of `strong` runs (they stay that colour) */
  strongColor?: string;
  /** px around the pointer that lights up */
  radius?: number;
  as?: "div" | "h1";
  className?: string;
  paragraphClassName?: string;
  style?: CSSProperties;
  /** inline content right after the last character (decoration, aria-hidden) */
  trail?: ReactNode;
  /** the words fade in from 0 to full, one after the other, within 1 s: on
   *  load (true), or the first time the text scrolls into view ("view") */
  appear?: boolean | "view";
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(hover: none)").matches) return;
    const chars = Array.from(root.querySelectorAll<HTMLSpanElement>("[data-ch]"));
    let raf = 0;
    let pt = { x: -1e4, y: -1e4 };
    let wasNear = false;
    const paint = () => {
      raf = 0;
      // skip the per-letter work while the pointer is nowhere near the block
      const box = root.getBoundingClientRect();
      const near =
        pt.x > box.left - radius && pt.x < box.right + radius && pt.y > box.top - radius && pt.y < box.bottom + radius;
      if (!near && !wasNear) return;
      wasNear = near;
      for (const el of chars) {
        const r = el.getBoundingClientRect();
        const d = Math.hypot(r.left + r.width / 2 - pt.x, r.top + r.height / 2 - pt.y);
        const k = Math.max(0, 1 - d / radius);
        const c = base.map((b, i) => Math.round(b + (lit[i] - b) * k));
        el.style.color = `rgb(${c[0]} ${c[1]} ${c[2]})`;
      }
    };
    const onMove = (e: PointerEvent) => {
      pt = { x: e.clientX, y: e.clientY };
      if (!raf) raf = requestAnimationFrame(paint);
    };
    // text moves under a still pointer when the page scrolls
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [base, lit, radius]);

  // words, in reading order, for the appear stagger
  const words = paragraphs.flat().reduce((n, r) => n + (r.strong ? 0 : (r.text.match(/\S+/g) ?? []).length), 0);
  let word = 0;

  // "view": hold the fade until the text is on screen
  const [waiting, setWaiting] = useState(appear === "view");
  useEffect(() => {
    const el = ref.current;
    if (!el || appear !== "view") return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setWaiting(false);
        io.disconnect();
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [appear]);

  const label = paragraphs.map((p) => p.map((r) => r.text).join("")).join(" ");

  return (
    <Tag
      ref={ref as never}
      aria-label={label}
      className={`${className ?? ""} ${waiting ? "[&_.animate-word-in]:[animation-play-state:paused]" : ""}`}
      style={{ color: `rgb(${base.join(" ")})`, ...style }}
    >
      {paragraphs.map((runs, i) => (
        <span key={i} aria-hidden className={`block ${paragraphClassName ?? ""}`}>
          {runs.map((run, j) =>
            run.strong ? (
              <span key={j} style={{ color: strongColor }}>
                {run.text}
              </span>
            ) : (
              (run.text.match(/\S+|\s+/g) ?? []).map((part, k) => {
                const chars = Array.from(part).map((ch, c) => (
                  <span key={c} data-ch className="transition-colors duration-[600ms] ease-out">
                    {ch}
                  </span>
                ));
                if (!appear || /^\s/.test(part)) return <Fragment key={`${j}-${k}`}>{chars}</Fragment>;
                // the last word starts at 0.6 s and, 0.4 s later, the whole text is in
                const delay = (word++ / Math.max(1, words - 1)) * 0.6;
                return (
                  <span key={`${j}-${k}`} className="animate-word-in" style={{ animationDelay: `${delay.toFixed(3)}s` }}>
                    {chars}
                  </span>
                );
              })
            )
          )}
          {i === paragraphs.length - 1 && trail}
        </span>
      ))}
    </Tag>
  );
}
