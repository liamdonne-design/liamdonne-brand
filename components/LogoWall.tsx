"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

export type WallLogo = { name: string; logo: string; height: number };

/**
 * A row of logos (after Framer's "Logo Wall"): every 3 s one slot, picked at
 * random (never the same one twice in a row), fades quickly to a logo picked
 * at random among those not on screen, so a logo never shows twice at once.
 * Logos are set in one mid grey so the wall reads as one quiet piece.
 */
const FADE = 0.35; // s, out then in
const EVERY = 3000; // ms

export default function LogoWall({ logos, columns = 4, rows = 1 }: { logos: WallLogo[]; columns?: number; rows?: number }) {
  const slots = columns * rows;
  const [shown, setShown] = useState(() => Array.from({ length: slots }, (_, i) => ({ id: `init-${i}`, logo: i % logos.length })));
  const last = useRef<number | null>(null);

  useEffect(() => {
    if (logos.length <= slots || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      setShown((cur) => {
        const choices = Array.from({ length: slots }, (_, i) => i).filter((i) => i !== last.current);
        const slot = choices[Math.floor(Math.random() * choices.length)];
        last.current = slot;
        // only logos that aren't on screen, the outgoing one included
        const onScreen = cur.map((c) => c.logo);
        const free = logos.map((_, i) => i).filter((i) => !onScreen.includes(i));
        if (!free.length) return cur;
        const next = [...cur];
        next[slot] = { id: `swap-${Date.now()}`, logo: free[Math.floor(Math.random() * free.length)] };
        return next;
      });
    }, EVERY);
    return () => clearInterval(id);
  }, [logos, slots]);

  return (
    <ul className="grid gap-x-2 gap-y-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      {shown.map((s, i) => {
        const l = logos[s.logo];
        return (
          <li key={i} className="grid h-[40px] place-items-center">
            <AnimatePresence mode="wait">
              <motion.img
                key={s.id}
                src={l.logo}
                alt={l.name}
                draggable={false}
                className="max-w-full select-none object-contain"
                // one mid grey (#999, as the "Worked with" label), so the wall stays quiet
                style={{ height: l.height, filter: "brightness(0) invert(0.6)" }}
                initial={s.id.startsWith("init") ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: FADE, ease: "easeInOut" }}
              />
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}
