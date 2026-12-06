"use client";

import { useEffect, useState } from "react";

/**
 * A figure whose digits roll like an odometer (as on ramp.com). Each digit is
 * a column of 0–9 written twice: once `start` turns true (the figure is
 * on screen), every column spins
 * one full turn before slowing down onto the right digit, staggered left to
 * right; after that, a change rolls just the digits that move. Other
 * characters (commas, spaces) stay put. Digits are matched from the right, so
 * 999 → 1,000 rolls the right columns.
 */
const SPINS = 1; // full turns on load
const CELLS = "0123456789".repeat(SPINS + 1).split("");

export default function RollingNumber({ value, start = true }: { value: string; start?: boolean }) {
  // false until `start` (every column at the top), true a frame after it
  const [landed, setLanded] = useState(false);
  // once the load spin is over, later changes use a short roll
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (!start) return;
    let inner = 0;
    const outer = requestAnimationFrame(() => (inner = requestAnimationFrame(() => setLanded(true))));
    const done = setTimeout(() => setSettled(true), 3000);
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
      clearTimeout(done);
    };
  }, [start]);

  const chars = Array.from(value);
  let d = -1;
  return (
    <span aria-label={value} className="inline-flex leading-none">
      {chars.map((ch, i) => {
        const key = chars.length - i; // from the right
        if (!/\d/.test(ch))
          return (
            <span key={`c${key}`} aria-hidden className="whitespace-pre">
              {ch}
            </span>
          );
        d++;
        // the load spin is long and eases out, each column a beat after the one on its left;
        // later changes are a short roll
        const transition = !landed
          ? "none"
          : settled
            ? "transform 900ms cubic-bezier(0.22, 1, 0.36, 1)"
            : `transform ${1400 + d * 120}ms cubic-bezier(0.16, 1, 0.3, 1) ${d * 60}ms`;
        const y = landed ? SPINS * 10 + +ch : 0;
        return (
          <span key={`d${key}`} aria-hidden className="relative inline-block h-[1em] overflow-hidden">
            <span className="invisible">0</span>
            <span
              className="absolute inset-x-0 top-0 flex flex-col motion-reduce:transition-none!"
              style={{ transform: `translateY(-${y}em)`, transition }}
            >
              {CELLS.map((n, k) => (
                <span key={k} className="h-[1em] leading-none">
                  {n}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
