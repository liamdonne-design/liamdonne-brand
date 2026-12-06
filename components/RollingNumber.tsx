"use client";

import { useEffect, useState } from "react";

/**
 * A figure whose digits roll like an odometer (as on ramp.com): each digit is
 * a column of 0–9 that slides to its value. It rolls up from 0 when it first
 * shows, then each time the figure changes. Other characters (commas, "y",
 * spaces) stay put. Digits are matched from the right, so 999 → 1,000 rolls
 * the right columns.
 */
const ROLL = "transform 900ms cubic-bezier(0.22, 1, 0.36, 1)";

export default function RollingNumber({ value }: { value: string }) {
  // first paint at 0, then roll to the real figure
  const [shown, setShown] = useState(() => value.replace(/\d/g, "0"));
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(value));
    return () => cancelAnimationFrame(id);
  }, [value]);

  const chars = Array.from(shown);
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
        // the delay ripples from left to right, like a counter turning over
        return (
          <span key={`d${key}`} aria-hidden className="relative inline-block h-[1em] overflow-hidden">
            <span className="invisible">0</span>
            <span
              className="absolute inset-x-0 top-0 flex flex-col motion-reduce:transition-none!"
              style={{ transform: `translateY(-${+ch}em)`, transition: ROLL, transitionDelay: `${i * 40}ms` }}
            >
              {"0123456789".split("").map((n) => (
                <span key={n} className="h-[1em] leading-none">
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
