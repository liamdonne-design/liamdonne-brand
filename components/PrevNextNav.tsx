"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Previous / next project at the foot of a case study. When the two don't
 * fit on one line (phones, long titles), only "Next project" stays; on a
 * phone it then takes the full width, its label on the left, the card a
 * little bigger. The previous one is kept out of the flow (not removed) so
 * its width can still be measured when the screen grows again.
 */
export default function PrevNextNav({ previous, next }: { previous: ReactNode; next: ReactNode }) {
  const nav = useRef<HTMLElement>(null);
  const prev = useRef<HTMLDivElement>(null);
  const nxt = useRef<HTMLDivElement>(null);
  // null until measured: guess "doesn't fit" on phones, "fits" above
  const [fits, setFits] = useState<boolean | null>(null);

  useEffect(() => {
    const el = nav.current;
    if (!el) return;
    const measure = () => {
      const n = nxt.current;
      if (!prev.current || !n) return;
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
      // "next" stretches when alone: read its natural width, not the stretched one
      const w = n.style.width;
      n.style.width = "max-content";
      const natural = n.offsetWidth;
      n.style.width = w;
      setFits(prev.current.offsetWidth + gap + natural <= el.clientWidth);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const prevHidden = fits === null ? "max-sm:invisible max-sm:absolute" : fits ? "" : "invisible absolute";
  // "next" alone on a phone: full width, its label on the left, the card a
  // little bigger; on larger screens it keeps its place on the right
  const nextLayout =
    fits === true
      ? "ml-auto w-max items-end"
      : "ml-auto w-max items-end max-sm:ml-0 max-sm:w-full max-sm:items-start max-sm:text-[14px] max-sm:[&_a]:w-full";
  return (
    <nav
      ref={nav}
      className="relative flex items-start justify-between gap-6 border-t border-black/10! py-12 text-[11.5px] sm:text-[17.5px] md:py-16"
    >
      <div ref={prev} aria-hidden={fits === false || undefined} className={`flex w-max flex-col items-start gap-4 ${prevHidden}`}>
        {previous}
      </div>
      <div ref={nxt} className={`flex flex-col gap-4 ${nextLayout}`}>
        {next}
      </div>
    </nav>
  );
}
