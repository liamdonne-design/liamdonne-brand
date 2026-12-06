import { Fragment, type CSSProperties, type ReactNode } from "react";
import { TOOL_DOTS, TOOL_DOTS_GRID } from "./toolDots";

/** The tools I use every day; their logos are dithered dots (toolDots.ts). */
const TOOLS = [
  { name: "Figma", icon: "figma" },
  { name: "Adobe Creative Suite", icon: "adobe" },
  { name: "Jitter", icon: "jitter" },
  { name: "Midjourney", icon: "midjourney" },
  { name: "Webflow", icon: "webflow" },
  { name: "Claude", icon: "claude" },
  { name: "Suno", icon: "suno" },
  { name: "ElevenLabs", icon: "elevenlabs" },
];

/**
 * Two crossed strips that loop forever, after Framer's "Loop Strip" (one dark,
 * one light, tilted ±4°): what I do on the dark one, my tools (icon + name)
 * on the light one, scrolling in opposite directions. On phones the two are
 * pulled apart (the screen is too narrow for them to cross). Full bleed; the
 * site clips the overflow on the sides.
 */
export default function LoopStrips({ skills }: { skills: string[] }) {
  return (
    <div aria-label="What I do and the tools I use" className="relative h-[130px] w-screen sm:h-[150px]">
      <Strip
        className="top-[72%] rotate-[4deg] bg-[#ebebeb] text-[#1f1f1f]"
        reverse
        items={TOOLS.map((t) => (
          <span key={t.name} className="group flex items-center gap-5 sm:gap-6">
            {/* dithered logo: ink at rest, brand colours under the cursor */}
            <DitherLogo dots={TOOL_DOTS[t.icon]} />
            {t.name}
          </span>
        ))}
      />
      <Strip
        className="top-[28%] -rotate-[4deg] bg-[#3d3d3d] text-white"
        items={skills.map((s) => (
          <span key={s} className="flex items-center gap-5 sm:gap-6">
            {s}
            <Star />
          </span>
        ))}
      />
    </div>
  );
}

function Strip({ items, className, reverse }: { items: ReactNode[]; className: string; reverse?: boolean }) {
  // one run, twice: the track slides by half its width, then starts over unseen
  const run = (hidden?: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((it, i) => (
        <Fragment key={i}>
          <li className="whitespace-nowrap pr-5 sm:pr-6">{it}</li>
        </Fragment>
      ))}
    </ul>
  );
  return (
    <div
      className={`absolute left-1/2 flex h-[36px] w-[120vw] -translate-x-1/2 -translate-y-1/2 items-center overflow-hidden sm:top-1/2 sm:h-[42px] ${className}`}
    >
      <div
        className="flex w-max animate-loop-strip text-[14px] font-medium tracking-[-0.01em] sm:text-[15px]"
        style={reverse ? { animationDirection: "reverse" } : undefined}
      >
        {run()}
        {run(true)}
      </div>
    </div>
  );
}

/**
 * The four-point star between the skills, dithered: a grid of dots, dense at
 * the heart and thinning out to the tips (4×4 Bayer ordered dither).
 */
const N = 13; // dots per side
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];
const DOTS: [number, number][] = [];
for (let r = 0; r < N; r++)
  for (let c = 0; c < N; c++) {
    const x = Math.abs((c + 0.5) / N - 0.5) * 2;
    const y = Math.abs((r + 0.5) / N - 0.5) * 2;
    const d = x ** 0.8 + y ** 0.8; // ≤ 1 inside the star
    if (d > 1) continue;
    const shade = 1 - d * d * 0.95; // full at the heart, a few dots at the tips
    if (shade > (BAYER[r % 4][c % 4] + 0.5) / 16) DOTS.push([c + 0.5, r + 0.5]);
  }

function Star() {
  return (
    <svg viewBox={`0 0 ${N} ${N}`} className="size-[17px] sm:size-[19px]" fill="currentColor" aria-hidden>
      {DOTS.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={0.42} />
      ))}
    </svg>
  );
}

/** A tool logo drawn in dots; each dot takes its brand colour on hover. */
function DitherLogo({ dots }: { dots: (typeof TOOL_DOTS)[string] }) {
  return (
    <svg viewBox={`0 0 ${TOOL_DOTS_GRID} ${TOOL_DOTS_GRID}`} className="size-[22px] sm:size-[24px]" aria-hidden>
      {dots.map(([c, r, color]) => (
        <circle
          key={`${c}-${r}`}
          cx={c + 0.5}
          cy={r + 0.5}
          r={0.42}
          className="fill-current transition-[fill] duration-300 group-hover:fill-[var(--c)]"
          style={{ "--c": color } as CSSProperties}
        />
      ))}
    </svg>
  );
}
