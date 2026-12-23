"use client";

import { useEffect, useRef, useState } from "react";
import StatTicker from "./StatTicker";

/**
 * "My 2026 at work": a thin bar of live figures, after ramp.com's "Agents
 * at work today": figures worked out from real dates and real counts, in
 * Bordeaux time, checked every second.
 *
 * Tickets and Slack messages: Notion and Slack can't be wired in, so each
 * count runs from a real figure Liam read (the anchors) and adds his average
 * per weekday at random moments in office hours (workCount). Re-read the real
 * counts now and then and update the anchors.
 */
const TZ = "Europe/Paris";
// Notion "Done" column, tickets since 1 January, read by Liam (Sunday 6 December 2026, evening)
const TICKETS = { anchor: { count: 256, y: 2026, m: 12, d: 6, h: 19 }, perDay: 3 };
// Slack messages sent since 1 January, read by Liam the same evening; 19.7 a weekday on average (his figure)
const SLACK = { anchor: { count: 4773, y: 2026, m: 12, d: 6, h: 19 }, perDay: 19.7 };
// minutes of music since 1 January: 41,551 read by Liam on Sunday 6 December 2026 (evening),
// so 41,551 / 340 days ≈ 122.2 a day, every day; added in listens of 5 to 27 minutes
// (16 on average, so ≈ 7.64 listens a day) at random moments round the clock
const MUSIC = { anchor: { count: 41551, y: 2026, m: 12, d: 6, h: 21 }, perDay: 122.2, min: 5, max: 27 };

/** like workCount, but whole listens of min–max minutes land at once, any hour of any day */
function listenCount(now: number, a: Anchor) {
  const year = new Date(now).getUTCFullYear();
  const fresh = a.y !== year;
  const from = fresh ? Date.UTC(year, 0, 1) : Date.UTC(a.y, a.m - 1, a.d, a.h);
  let count = fresh ? 0 : a.count;
  const perListen = (MUSIC.min + MUSIC.max) / 2;
  const listens = MUSIC.perDay / perListen;
  const whole = Math.floor(listens);
  for (let day = Math.floor(from / DAY); day * DAY <= now; day++) {
    const n = whole + (seeded(day, 3500) < listens - whole ? 1 : 0);
    for (let s = 0; s < n; s++) {
      const t = day * DAY + Math.floor(seeded(day, 3000 + s) * DAY);
      if (t > from && t <= now) count += MUSIC.min + Math.floor(seeded(day, 3200 + s) * (MUSIC.max - MUSIC.min + 1));
    }
  }
  return count.toLocaleString("en-US");
}
// coffees since 1 January: 2 to 3 a day, every day (Liam), so 2.5 on average, between 8:00 and 17:00
const COFFEES = { anchor: { count: 0, y: 2026, m: 1, d: 1, h: 0 }, perDay: 2.5 };

/** Bordeaux wall-clock time, as a UTC timestamp so day maths ignore DST. */
function parisNow() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date())
      .map((p) => [p.type, p.value])
  );
  return Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
}

const DAY = 86_400_000;

/** a stable pseudo-random number in [0, 1) for one slot on one day */
function seeded(day: number, slot: number) {
  const x = Math.sin(day * 12.9898 + slot * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

type Anchor = { count: number; y: number; m: number; d: number; h: number };

/**
 * A count that grows during the working week, from a real figure: each
 * weekday adds `perDay` on average (19.7 → 19 or 20, drawn for that day),
 * each +1 at a random moment in a 9-hour window (9:00–18:00 French time, or
 * from `from`); `everyDay` counts weekends too. Seeded by
 * the date (and `salt`, so two counters don't move together): the same for
 * every visitor, never going back. `yearly` starts again from 0 on 1 January.
 */
function workCount(
  now: number,
  a: Anchor,
  perDay: number,
  salt: number,
  { yearly = false, everyDay = false, from: startHour = 9 }: { yearly?: boolean; everyDay?: boolean; from?: number } = {}
) {
  const year = new Date(now).getUTCFullYear();
  const fresh = yearly && a.y !== year;
  const from = fresh ? Date.UTC(year, 0, 1) : Date.UTC(a.y, a.m - 1, a.d, a.h);
  let count = fresh ? 0 : a.count;
  const whole = Math.floor(perDay);
  for (let day = Math.floor(from / DAY); day * DAY <= now; day++) {
    const wd = new Date(day * DAY).getUTCDay();
    if (!everyDay && (wd === 0 || wd === 6)) continue; // weekends off
    const n = whole + (seeded(day, salt * 1000 + 500) < perDay - whole ? 1 : 0);
    for (let s = 0; s < n; s++) {
      const t = day * DAY + startHour * 3_600_000 + Math.floor(seeded(day, salt * 1000 + s) * 9 * 3_600_000);
      if (t > from && t <= now) count++;
    }
  }
  return count.toLocaleString("en-US");
}

// the first year the bar counts; later years can be picked to compare
const FIRST_YEAR = 2026;

/** in development only, ?now=2027-01-15 previews the bar at another date */
function previewNow() {
  if (process.env.NODE_ENV === "production") return null;
  const q = new URLSearchParams(window.location.search).get("now");
  const t = q ? Date.parse(`${q}T12:00:00Z`) : NaN;
  return Number.isNaN(t) ? null : t;
}

export default function LiveStats() {
  const [now, setNow] = useState<number | null>(null);
  // the year being shown: null = the current one, live
  const [picked, setPicked] = useState<number | null>(null);
  useEffect(() => {
    const preview = previewNow();
    const tick = () => setNow(preview ?? parisNow());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // the title switches to the new year at midnight on 1 January, Bordeaux time
  const current = now ? new Date(now).getUTCFullYear() : FIRST_YEAR;
  const year = picked && picked < current ? picked : current;
  // a past year shows its totals as they stood at the end of 31 December
  const at = now === null ? null : year < current ? Date.UTC(year, 11, 31, 23, 59, 59) : now;
  const stats = [
    { label: "Design tasks completed", value: at ? workCount(at, TICKETS.anchor, TICKETS.perDay, 0, { yearly: true }) : "--" },
    { label: "Slack messages sent", value: at ? workCount(at, SLACK.anchor, SLACK.perDay, 1, { yearly: true }) : "--" },
    { label: "Coffees drunk", value: at ? workCount(at, COFFEES.anchor, COFFEES.perDay, 2, { yearly: true, everyDay: true, from: 8 }) : "--" },
    { label: "Minutes of music", value: at ? listenCount(at, MUSIC.anchor) : "--" },
  ];
  const years = Array.from({ length: Math.max(1, current - FIRST_YEAR + 1) }, (_, i) => current - i);

  return (
    <StatTicker
      title={
        <>
          My{" "}
          {years.length > 1 ? (
            <YearPicker year={year} years={years} onPick={(y) => setPicked(y === current ? null : y)} />
          ) : (
            year
          )}{" "}
          at work
        </>
      }
      stats={stats}
      ready={!!now}
    />
  );
}

/** the year in the title, as a small dropdown to look back at a past year */
function YearPicker({ year, years, onPick }: { year: number; years: number[]; onPick: (y: number) => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <span ref={box} className="relative inline-block align-middle">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Year: ${year}`}
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex cursor-pointer items-center gap-1 rounded-[6px] px-[6px] py-[5px] uppercase transition-colors duration-300 hover:bg-[var(--ui-chip)] ${open ? "bg-[var(--ui-chip)]" : ""}`}
      >
        {year}
        <svg
          aria-hidden
          viewBox="0 0 12 12"
          className={`size-[10px] transition-transform duration-300 ease-out ${open ? "rotate-180" : ""}`}
        >
          <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label="Year"
          className="absolute left-0 top-[calc(100%+4px)] z-30 min-w-full rounded-[6px] border border-black/10! bg-[var(--ui-bg)] p-1"
        >
          {years
            .filter((y) => y !== year)
            .map((y) => (
              <li key={y} role="option" aria-selected={false}>
                <button
                  type="button"
                  onClick={() => {
                    onPick(y);
                    setOpen(false);
                  }}
                  className="w-full cursor-pointer rounded-[4px] px-[6px] py-[5px] text-left transition-colors duration-300 hover:bg-[var(--ui-chip)]"
                >
                  {y}
                </button>
              </li>
            ))}
        </ul>
      )}
    </span>
  );
}
