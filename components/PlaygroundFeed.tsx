"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { PlaygroundItem } from "@/content/playground";
import { Media } from "./PlaygroundCanvas";
import CursorTooltip from "./CursorTooltip";
import { iconsaxIcons } from "@/lib/icons-iconsax";

const CloseIcon = iconsaxIcons.x;

/** "frosted-button.mp4": the id, with the file type of its visual */
const fileName = (it: PlaygroundItem) =>
  `${it.id}.${it.media.src.split(".").pop()}`;

const KEY = "playground-likes";

/**
 * Likes, counted for everyone by /api/likes (a small Redis database). Without
 * the database (503), they are kept in this browser only.
 */
function useLikes() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [shared, setShared] = useState(false);
  useEffect(() => {
    let alive = true;
    fetch("/api/likes", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(
        (d: {
          counts: Record<string, number>;
          liked: Record<string, boolean>;
        }) => {
          if (!alive) return;
          setShared(true);
          setCounts(d.counts);
          setLiked(d.liked);
        },
      )
      .catch(() => {
        if (!alive) return;
        try {
          const mine = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<
            string,
            boolean
          >;
          setLiked(mine);
          setCounts(
            Object.fromEntries(
              Object.entries(mine).map(([k, v]) => [k, v ? 1 : 0]),
            ),
          );
        } catch {}
      });
    return () => {
      alive = false;
    };
  }, []);

  const toggle = (id: string) => {
    const on = !liked[id];
    // answer at once, then settle on the server's count
    setLiked((l) => ({ ...l, [id]: on }));
    setCounts((c) => ({
      ...c,
      [id]: Math.max(0, (c[id] ?? 0) + (on ? 1 : -1)),
    }));
    if (shared) {
      fetch("/api/likes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      })
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((d: { liked: boolean; count: number }) => {
          setLiked((l) => ({ ...l, [id]: d.liked }));
          setCounts((c) => ({ ...c, [id]: d.count }));
        })
        .catch(() => {});
    } else {
      try {
        localStorage.setItem(KEY, JSON.stringify({ ...liked, [id]: on }));
      } catch {}
    }
  };
  return { counts, liked, toggle };
}

/** 1234 → "1.2k", as on Figma Community */
const short = (n: number) =>
  n >= 1000
    ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "")}k`
    : String(n);

/** The heart button, after Figma Community: an outlined pill, the heart, then the count. */
function Like({
  on,
  count,
  onClick,
  label,
}: {
  on: boolean;
  count: number;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      aria-label={on ? `Unlike ${label}` : `Like ${label}`}
      className="flex h-6 shrink-0 items-center gap-1 rounded-[6px] border border-[#e6e6e6] bg-white px-1.5 text-[11px] font-medium text-[#1f1f1f] transition-colors duration-200 hover:bg-[#f5f5f5]"
    >
      <motion.svg
        key={String(on)}
        viewBox="0 0 24 24"
        className="size-3"
        initial={on ? { scale: 0.6 } : false}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 600, damping: 18 }}
        aria-hidden
      >
        <path
          d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7C19.5 15.9 12 20.5 12 20.5Z"
          fill={on ? "#f24822" : "none"}
          stroke={on ? "#f24822" : "currentColor"}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </motion.svg>
      <span className="font-mono tabular-nums">{short(count)}</span>
    </button>
  );
}

type Sort = "recent" | "liked";

/** How many columns fit the screen */
function useColumns() {
  const [n, setN] = useState(4);
  useEffect(() => {
    const on = () => {
      const w = window.innerWidth;
      setN(w < 640 ? 1 : w < 1024 ? 2 : 4);
    };
    on();
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return n;
}

/**
 * The Playground as a feed, after Figma Community: masonry columns where each
 * card is the visual at its own proportions, framed with a grey hairline;
 * under each, the file name on the left and a like button on the right.
 * RECENT / MOST LIKED sorts it (RECENT by default, the list's own order).
 * A click opens the piece over the blurred page, its name top left, "Esc to
 * close" and a cross top right, the tools under it.
 */
export default function PlaygroundFeed({ items }: { items: PlaygroundItem[] }) {
  const [open, setOpen] = useState<PlaygroundItem | null>(null);
  const [sort, setSort] = useState<Sort>("recent");
  const { counts, liked, toggle } = useLikes();
  const n = useColumns();

  // sorted once on demand, not on every like, so cards don't jump under the cursor
  const [order, setOrder] = useState(items);
  const pick = (s: Sort) => {
    setSort(s);
    setOrder(
      s === "recent"
        ? items
        : [...items].sort((a, b) => (counts[b.id] ?? 0) - (counts[a.id] ?? 0)),
    );
  };

  // each piece goes to the shortest column, so the feed reads left to right
  const columns: PlaygroundItem[][] = Array.from({ length: n }, () => []);
  const heights = Array(n).fill(0);
  for (const it of order) {
    const c = heights.indexOf(Math.min(...heights));
    columns[c].push(it);
    heights[c] += it.media.height / it.media.width + 0.15;
  }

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
        <div className="mx-auto mt-16 w-full max-w-[1376px] px-4 sm:px-[71px]">
          {/* sort, above the first project */}
          <div role="tablist" aria-label="Sort" className="mb-5 flex gap-4">
            {(
              [
                ["recent", "Recent"],
                ["liked", "Most liked"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={sort === id}
                onClick={() => pick(id)}
                className={`font-mono text-[12px] uppercase leading-[1.3] tracking-[0.04em] transition-colors duration-200 ${
                  sort === id
                    ? "text-[#1f1f1f]"
                    : "text-[#999] hover:text-[#1f1f1f]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-start gap-6">
            {columns.map((col, c) => (
              <ul key={c} className="flex min-w-0 flex-1 flex-col gap-8">
                {col.map((it) => (
                  <li key={it.id}>
                    <button
                      type="button"
                      data-cursor-tooltip="View details"
                      onClick={() => setOpen(it)}
                      className={`block w-full overflow-hidden rounded-[12px] ${it.framed ? "border border-[#e6e6e6] transition-[border-color] duration-200 hover:border-[#cfcfcf]" : ""}`}
                      style={{
                        aspectRatio: `${it.media.width} / ${it.media.height}`,
                      }}
                    >
                      <Media item={it} lite />
                    </button>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <p className="truncate font-mono text-[12px] leading-[1.3] text-[#1f1f1f]">
                        {fileName(it)}
                      </p>
                      <Like
                        on={!!liked[it.id]}
                        count={counts[it.id] ?? 0}
                        onClick={() => toggle(it.id)}
                        label={fileName(it)}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </CursorTooltip>

      {/* the piece, over the blurred page */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="detail"
            role="dialog"
            aria-modal="true"
            aria-label={fileName(open)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-white/50 p-6 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            onClick={() => setOpen(null)}
          >
            <div className="absolute left-5 top-4 font-mono text-[11px] leading-[1.35]">
              <p className="text-[#1f1f1f]">{fileName(open)}</p>
            </div>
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
              className="flex max-h-full flex-col items-center"
              initial={{ y: 12, scale: 0.98 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 8, scale: 0.98 }}
              transition={{ duration: 0.35, ease: [0.45, 0, 0.25, 1] }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: `min(720px, calc(100vw - 3rem), calc(62dvh * ${open.media.width} / ${open.media.height}))`,
              }}
            >
              <div
                className={`w-full overflow-hidden rounded-[12px] ${open.framed ? "border border-[#e6e6e6]" : ""}`}
                style={{
                  aspectRatio: `${open.media.width} / ${open.media.height}`,
                }}
              >
                <Media item={open} big />
              </div>
              <div className="mt-4 w-full">
                <ul aria-label="Tools" className="flex flex-wrap gap-1.5">
                  {open.tools.map((tool) => (
                    <li
                      key={tool}
                      className="rounded-[6px] bg-[#ebebeb] px-2 py-0.5 font-mono text-[12px] leading-[1.4] text-[#1f1f1f]"
                    >
                      {tool}
                    </li>
                  ))}
                </ul>
                {open.text?.map((p, i) => (
                  <p
                    key={i}
                    className="mt-3 max-w-prose text-[15px] leading-relaxed text-[#6b6b68]"
                  >
                    {p}
                  </p>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
