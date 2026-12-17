"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import CursorTooltip from "./CursorTooltip";

export type AiTool = {
  title: string;
  tag: string;
  text: string;
  href: string;
  video: string;
};

/**
 * AI tools I built, after Framer's "ImageProjectIndex": a numbered index on
 * the left (hover or focus picks a tool, a click opens it; the cursor says "Try out the tool"), the picked tool's
 * recording on the right, wiping in from the right.
 */
export default function AiTools({ tools }: { tools: AiTool[] }) {
  const [current, setCurrent] = useState(0);
  const reduced = useReducedMotion();
  const tool = tools[current];
  return (
    <CursorTooltip>
      <div className="grid gap-5 md:grid-cols-[minmax(0,42%)_minmax(0,1fr)]">
        <div className="flex flex-col">
          <div className="flex flex-1 flex-col border-b border-black/10!">
            {tools.map((t, i) => {
              const active = i === current;
              return (
                <a
                  key={t.title}
                  href={t.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-current={active ? "true" : undefined}
                  onMouseEnter={() => setCurrent(i)}
                  onFocus={() => setCurrent(i)}
                  data-cursor-tooltip="Try out the tool"
                  className="group flex flex-1 items-start gap-4 border-t border-black/10! py-5 outline-none"
                >
                  <span
                    className={`w-6 shrink-0 pt-1.5 font-mono text-[12px] transition-colors duration-300 ${active ? "text-[var(--ui-fg)]" : "text-[#999]"}`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[26px] font-medium leading-[1.1] tracking-[-0.04em] transition-colors duration-300 md:text-[30px] ${active ? "text-[var(--ui-fg)]" : "text-[#999]"}`}
                      >
                        {t.title}
                      </span>
                      <span className="rounded-[6px] bg-[var(--ui-chip)] px-[5px] py-[1px] font-mono text-[11px] leading-[1.3] text-[var(--ui-fg)]">
                        {t.tag}
                      </span>
                    </span>
                    <span className="mt-2 block text-[14px] leading-[1.45] text-[#6b6b68]">
                      {t.text}
                    </span>
                  </span>
                </a>
              );
            })}
          </div>
        </div>
        {/* the picked tool's recording; a click opens the tool too */}
        <a
          href={tool.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${tool.title}`}
          tabIndex={-1}
          data-cursor-tooltip="Try out the tool"
          className="group relative block aspect-[1.52] overflow-hidden rounded-[12px] bg-[var(--ui-chip)] md:aspect-auto md:min-h-[444px]"
        >
          <AnimatePresence initial={false}>
            <motion.video
              key={tool.video}
              src={tool.video}
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 size-full object-cover"
              initial={
                reduced
                  ? false
                  : { clipPath: "inset(0 0 0 100%)", scale: 1.055 }
              }
              animate={{ clipPath: "inset(0 0 0 0%)", scale: 1 }}
              exit={{
                opacity: 0,
                transition: { duration: 0.18, delay: reduced ? 0 : 0.45 },
              }}
              transition={{
                duration: reduced ? 0 : 0.65,
                ease: [0.25, 0.75, 0.2, 1],
              }}
            />
          </AnimatePresence>
          <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(0,0,0,0.55)_100%)]" />
          <span className="absolute inset-x-0 bottom-0 p-6 text-white">
            <span className="text-[20px] font-medium leading-[1.1] tracking-[-0.03em]">
              {tool.title}
            </span>
          </span>
        </a>
      </div>
    </CursorTooltip>
  );
}
