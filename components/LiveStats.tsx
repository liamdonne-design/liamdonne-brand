"use client";

import { useEffect, useState } from "react";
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

export default function LiveStats() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(parisNow());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const year = now ? new Date(now).getUTCFullYear() : 2026;
  const stats = [
    { label: "Design tasks completed", value: now ? workCount(now, TICKETS.anchor, TICKETS.perDay, 0, { yearly: true }) : "--" },
    { label: "Slack messages sent", value: now ? workCount(now, SLACK.anchor, SLACK.perDay, 1, { yearly: true }) : "--" },
    { label: "Coffees drunk", value: now ? workCount(now, COFFEES.anchor, COFFEES.perDay, 2, { yearly: true, everyDay: true, from: 8 }) : "--" },
    { label: "Minutes of music", value: now ? listenCount(now, MUSIC.anchor) : "--" },
  ];

  return <StatTicker title={`My ${year} at work`} stats={stats} ready={!!now} />;
}
