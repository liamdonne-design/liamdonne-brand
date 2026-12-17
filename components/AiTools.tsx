"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { iconsaxIcons } from "@/lib/icons-iconsax";
import CursorTooltip from "./CursorTooltip";

export type AiTool = {
  title: string;
  tag: string;
  text: string;
  video: string;
  /** where the preview crops the recording, e.g. "left" to keep the left side in view */
  position?: string;
  /** the recording's size, for the popup's proportions */
  width: number;
  height: number;
};

const CloseIcon = iconsaxIcons.x;

/**
 * AI tools I built, after Framer's "ImageProjectIndex": a numbered index on
 * the left (hover or focus picks a tool), the picked tool's recording on the
 * right, wiping in from the right. A click opens the recording in a popup,
 * over the blurred page (the artifacts can't be shared outside Synapse).
 */
export default function AiTools({ tools }: { tools: AiTool[] }) {
  const [current, setCurrent] = useState(0);
  const reduced = useReducedMotion();
  const tool = tools[current];
  const [open, setOpen] = useState<AiTool | null>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);
  return (
    <>
      <CursorTooltip>
        <div className="grid gap-5 md:grid-cols-[minmax(0,42%)_minmax(0,1fr)]">
          <div className="flex flex-col">
            <div className="flex flex-1 flex-col border-b border-black/10!">
              {tools.map((t, i) => {
                const active = i === current;
                return (
                  <button
                    key={t.title}
                    type="button"
                    onClick={() => setOpen(t)}
                    aria-current={active ? "true" : undefined}
                    onMouseEnter={() => setCurrent(i)}
                    onFocus={() => setCurrent(i)}
                    data-cursor-tooltip="Watch the video"
                    className="group flex flex-1 items-start gap-4 text-left border-t border-black/10! py-5 outline-none"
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
                  </button>
                );
              })}
            </div>
          </div>
          {/* the picked tool's recording; a click opens it bigger */}
          <button
            type="button"
            onClick={() => setOpen(tool)}
            aria-label={`Watch the ${tool.title} video`}
            tabIndex={-1}
            data-cursor-tooltip="Watch the video"
            className="group relative block aspect-[1.52] w-full overflow-hidden rounded-[12px] bg-[var(--ui-chip)] md:aspect-auto md:min-h-[444px]"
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
              style={{ objectPosition: tool.position ?? "center" }}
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
          </button>
        </div>
      </CursorTooltip>

      {/* the recording, big, over the blurred page */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="video"
            role="dialog"
            aria-modal="true"
            aria-label={`${open.title} video`}
            className="fixed inset-0 z-50 flex items-center justify-center bg-white/50 p-6 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            onClick={() => setOpen(null)}
          >
            <p className="absolute left-5 top-4 font-mono text-[11px] leading-[1.35] text-[#1f1f1f]">
              {open.title}
            </p>
            <button
              type="button"
              onClick={() => setOpen(null)}
              className="absolute right-4 top-3 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.04em] text-[#1f1f1f]"
            >
              Esc to close
              <span className="size-5 [&>svg]:size-5">
                <CloseIcon />
              </span>
            </button>
            <motion.div
              initial={{ y: 12, scale: 0.98 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 8, scale: 0.98 }}
              transition={{ duration: 0.35, ease: [0.45, 0, 0.25, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="overflow-hidden rounded-[12px] border border-[#e6e6e6]"
              style={{
                width: `min(1100px, calc(100vw - 3rem), calc(80dvh * ${open.width} / ${open.height}))`,
                aspectRatio: `${open.width} / ${open.height}`,
              }}
            >
              <video
                src={open.video}
                autoPlay
                muted
                loop
                playsInline
                className="block size-full object-cover"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
