"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { cn } from "@/lib/utils";
import { spring } from "@/lib/springs";
import { fontWeights } from "@/lib/font-weight";
import { useShape } from "@/lib/shape-context";

// Offset from the pointer tip, so the label sits beside the cursor, not under it.
const OFFSET = { x: 14, y: 18 };
// On touch, the label stays this long after a tap, then fades.
const TOUCH_MS = 2500;
// Keep a tapped label this far from the screen edges.
const EDGE = 12;
// Trailing spring: a touch of lag and weight, settles without wobble.
const FOLLOW = { stiffness: 380, damping: 32, mass: 0.6 };

/**
 * A Fluid-style tooltip that trails the cursor while it is over any
 * `[data-cursor-tooltip]` element inside `children`, showing that element's
 * attribute value as its label. Same look and enter/exit as the Fluid Tooltip
 * (components/ui/tooltip.tsx); it leans a little into fast horizontal moves.
 * On touch screens there is no hover: a tap on the element shows its label
 * just above it for a moment instead.
 */
export default function CursorTooltip({ children }: { children: ReactNode }) {
  const shape = useShape();
  const [label, setLabel] = useState<string | null>(null);
  // set when the label came from a tap, not from a hovering pointer
  const [touched, setTouched] = useState(false);
  const tipRef = useRef<HTMLDivElement>(null);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, FOLLOW);
  const y = useSpring(my, FOLLOW);
  // tilt with horizontal speed, clamped, then eased back to level
  const vx = useVelocity(x);
  const rotate = useSpring(
    useTransform(vx, [-2000, 2000], [-8, 8], { clamp: true }),
    {
      stiffness: 200,
      damping: 20,
    },
  );

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    const target = (e.target as HTMLElement).closest<HTMLElement>(
      "[data-cursor-tooltip]",
    );
    const next = target?.dataset.cursorTooltip ?? null;
    const px = e.clientX + OFFSET.x;
    const py = e.clientY + OFFSET.y;
    if (next && !label) {
      // appearing: start right at the pointer instead of flying in from afar
      mx.jump(px);
      my.jump(py);
      x.jump(px);
      y.jump(py);
    } else {
      mx.set(px);
      my.set(py);
    }
    if (next !== label) setLabel(next);
  };

  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "touch") return;
    const target = (e.target as HTMLElement).closest<HTMLElement>(
      "[data-cursor-tooltip]",
    );
    const next = target?.dataset.cursorTooltip;
    if (!target || !next) {
      setLabel(null);
      return;
    }
    // centred just above the tapped element, so the finger doesn't hide it
    const r = target.getBoundingClientRect();
    const px = r.left + r.width / 2;
    const py = r.top - 8;
    mx.jump(px);
    my.jump(py);
    x.jump(px);
    y.jump(py);
    setTouched(true);
    setLabel(next);
  };

  // a tapped label: keep it inside the screen, hide it after a moment or on scroll
  useLayoutEffect(() => {
    if (!touched || !label || !tipRef.current) return;
    const half = tipRef.current.offsetWidth / 2;
    const cx = Math.min(
      Math.max(mx.get(), EDGE + half),
      window.innerWidth - EDGE - half,
    );
    mx.jump(cx);
    x.jump(cx);
  }, [touched, label, mx, x]);
  useEffect(() => {
    if (!touched || !label) return;
    const hide = () => setLabel(null);
    const t = window.setTimeout(hide, TOUCH_MS);
    window.addEventListener("scroll", hide, { passive: true, once: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("scroll", hide);
    };
  }, [touched, label]);

  return (
    <div
      onPointerMove={(e) => {
        if (e.pointerType === "mouse" || e.pointerType === "pen")
          setTouched(false);
        onMove(e);
      }}
      onPointerDown={onDown}
      onPointerLeave={(e) => {
        if (e.pointerType !== "touch") setLabel(null);
      }}
    >
      {children}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-50"
        style={{ x, y, rotate, transformOrigin: "0% 0%" }}
      >
        {/* a tapped label is centred above its element; a hovered one trails the cursor */}
        <div
          ref={tipRef}
          className={touched ? "-translate-x-1/2 -translate-y-full" : undefined}
        >
          <AnimatePresence>
            {label && (
              <motion.div
                key="tip"
                className={cn(
                  "whitespace-nowrap bg-foreground text-background text-[length:var(--fs-caption,12px)] leading-[var(--lh-caption,16px)] px-2 py-1",
                  "[text-box:trim-both_cap_alphabetic] supports-[text-box:trim-both]:py-2",
                  shape.bg,
                )}
                style={{ fontVariationSettings: fontWeights.normal }}
                initial={{ opacity: 0, y: -4, scale: 0.96 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: spring.fast,
                }}
                exit={{ opacity: 0, scale: 0.96, transition: spring.fast.exit }}
              >
                {/* a label written *like this* shows in italics, without the asterisks */}
                {/^\*.+\*$/.test(label) ? <em>{label.slice(1, -1)}</em> : label}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
