"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";

/** an inline element inside a paragraph (an icon, a tag), revealed like one word; `text` is what screen readers get */
export type RevealNode = {
  node: ReactNode;
  text: string;
  /** keeps its own colour (a coloured icon): faded with opacity instead of recoloured */
  tint?: boolean;
};
/** a paragraph: plain text, or text and inline elements in order */
export type RevealParagraph = string | (string | RevealNode)[];

/**
 * Text that darkens word by word as it scrolls up the screen, from `muted` to
 * `ink`, and lightens again on the way back (after Framer's "Text Reveal on
 * Scroll"): the block starts revealing when its top enters the screen and is
 * fully inked when its bottom reaches the middle. Inline elements (an icon, a
 * tag) take the same colour as the word they stand in for; coloured ones
 * (`tint`) fade with opacity to match. The scroll effect only runs when the
 * text doesn't fit on screen on arrival (phones); when it's all in view
 * (desktop), the words simply fade in one after the other on load.
 */
export default function ScrollRevealText({
  paragraphs,
  muted,
  ink,
  className,
  paragraphClassName,
}: {
  paragraphs: RevealParagraph[];
  muted: string;
  ink: string;
  className?: string;
  paragraphClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // reveal only if the text runs past the bottom of the screen at the top of the page
  const [reveal, setReveal] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let live = true;
    // measured once the web fonts are in, since they change where the lines break
    document.fonts.ready.then(() => {
      if (!live) return;
      const bottom = el.getBoundingClientRect().bottom + window.scrollY;
      setReveal(bottom > window.innerHeight);
    });
    return () => {
      live = false;
    };
  }, []);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end center"],
  });
  // a spring of about 0.4 s, as in the Framer component
  const progress = useSpring(scrollYProgress, {
    stiffness: 1060,
    damping: 65,
    mass: 1,
    restDelta: 0.001,
  });

  const parts = paragraphs.map((p) => (typeof p === "string" ? [p] : p));
  const total = parts
    .flat()
    .reduce(
      (n, part) =>
        n + (typeof part === "string" ? (part.match(/\S+/g) ?? []).length : 1),
      0,
    );
  const label = parts
    .map((p) =>
      p.map((part) => (typeof part === "string" ? part : part.text)).join(""),
    )
    .join(" ");
  let index = 0;
  const word = (key: string, children: ReactNode, tint = false) => {
    const at = index++;
    return (
      <Word
        key={key}
        progress={progress}
        range={[at / total, (at + 1) / total]}
        muted={muted}
        ink={ink}
        reveal={reveal}
        tint={tint}
        // on load: the last word starts at 0.6 s, the whole text is in by 1 s
        delay={(at / Math.max(1, total - 1)) * 0.6}
      >
        {children}
      </Word>
    );
  };

  return (
    <div
      ref={ref}
      aria-label={label}
      className={className}
      style={{ color: reveal ? muted : ink }}
    >
      {parts.map((p, i) => (
        <span
          key={i}
          aria-hidden
          className={`block ${paragraphClassName ?? ""}`}
        >
          {p.map((part, j) =>
            typeof part === "string"
              ? (part.match(/\S+|\s+/g) ?? []).map((bit, k) =>
                  /^\s/.test(bit) ? bit : word(`${j}-${k}`, bit),
                )
              : word(`${j}`, part.node, part.tint),
          )}
        </span>
      ))}
    </div>
  );
}

// the muted grey's strength against the ink, as an opacity, for coloured icons
const MUTED_OPACITY = 0.2;

function Word({
  progress,
  range,
  muted,
  ink,
  reveal,
  tint,
  delay,
  children,
}: {
  reveal: boolean;
  tint: boolean;
  delay: number;
  progress: MotionValue<number>;
  range: [number, number];
  muted: string;
  ink: string;
  children: ReactNode;
}) {
  const color = useTransform(progress, range, [muted, ink]);
  const opacity = useTransform(progress, range, [MUTED_OPACITY, 1]);
  if (!reveal)
    return (
      <span
        className="animate-word-in"
        style={{ color: ink, animationDelay: `${delay.toFixed(3)}s` }}
      >
        {children}
      </span>
    );
  return (
    <motion.span style={tint ? { opacity } : { color }}>{children}</motion.span>
  );
}
