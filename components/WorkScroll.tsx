"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Work on desktop: one fixed text panel on the left (company, role, a few
 * lines) that cross-fades to the next company when its projects reach the
 * middle of the screen; the projects scroll on the right. On phones each
 * company's text sits above its own projects, as before.
 */
export default function WorkScroll({ headers, sections }: { headers: ReactNode[]; sections: ReactNode[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);
  // the panel stays exactly where it first sits: pinned at its own starting
  // height. Measured on its column, which never moves (the sticky panel itself
  // would report where it is stuck, e.g. after a reload halfway down the page)
  const column = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState<number | null>(null);
  useEffect(() => {
    const measure = () => {
      const el = column.current;
      if (el) setTop(el.getBoundingClientRect().top + window.scrollY);
    };
    measure();
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.45;
      let i = 0;
      refs.current.forEach((el, k) => {
        if (el && el.getBoundingClientRect().top <= line) i = k;
      });
      setActive(i);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="md:grid md:grid-cols-[1fr_2fr] md:gap-[27px]">
      {/* desktop: every company's text stacked in one cell, only the active one shown */}
      <div ref={column} className="hidden md:block">
        <div className={top === null ? "grid" : "sticky grid"} style={top === null ? undefined : { top }}>
          {headers.map((h, i) => (
            <div
              key={i}
              aria-hidden={i !== active}
              className={`[grid-area:1/1] transition-opacity duration-500 ease-in-out ${
                i === active ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              {h}
            </div>
          ))}
        </div>
      </div>
      <div>
        {sections.map((s, i) => (
          <section
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className={i > 0 ? "mt-16 md:mt-40" : ""}
          >
            <div className="mb-6 md:hidden">{headers[i]}</div>
            {s}
          </section>
        ))}
      </div>
    </div>
  );
}
