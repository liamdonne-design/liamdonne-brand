"use client";

import { useEffect, useState } from "react";

// Bordeaux, France
const LAT = 44.8378;
const LON = -0.5792;
const TZ = "Europe/Paris";

/**
 * Is the sun up in Bordeaux at this instant? The sun's elevation from the
 * usual low-precision solar formulas (good to a few minutes), counted as up
 * once its upper edge clears the horizon (−0.833°, refraction included).
 */
function sunIsUp(date: Date) {
  const rad = Math.PI / 180;
  const days = date.getTime() / 86_400_000 - 10_957.5; // since J2000
  const meanLong = (280.46 + 0.9856474 * days) % 360;
  const anomaly = ((357.528 + 0.9856003 * days) % 360) * rad;
  const eclLong =
    (meanLong + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)) * rad;
  const obliquity = (23.439 - 0.0000004 * days) * rad;
  const ra = Math.atan2(
    Math.cos(obliquity) * Math.sin(eclLong),
    Math.cos(eclLong),
  );
  const dec = Math.asin(Math.sin(obliquity) * Math.sin(eclLong));
  const gmst = (18.697374558 + 24.06570982441908 * days) % 24; // hours
  const hourAngle = (gmst * 15 + LON) * rad - ra;
  const elevation = Math.asin(
    Math.sin(LAT * rad) * Math.sin(dec) +
      Math.cos(LAT * rad) * Math.cos(dec) * Math.cos(hourAngle),
  );
  return elevation / rad > -0.833;
}

/** "2:25AM", Bordeaux time */
function clock(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(date)
    .replace(/\s/g, "");
}

/** the current time, ticking every second (null until mounted, so server and client agree) */
function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

/** a sun by day, a moon by night, from the sun's real position over Bordeaux */
export function BordeauxSky({ className }: { className?: string }) {
  const now = useNow();
  const day = now ? sunIsUp(now) : true;
  return (
    <span
      className={`inline-block ${now ? "" : "invisible"} ${className ?? ""}`}
    >
      {/* sun #FFB700, moon #005EFF (Liam's colours) */}
      {day ? <Sun /> : <Moon />}
    </span>
  );
}

/** Bordeaux's time, live ("2:25AM"), in a grey tag */
export function BordeauxClock({ className }: { className?: string }) {
  const now = useNow();
  return (
    <time
      className={`inline-block rounded-[0.35em] bg-[var(--ui-chip)] px-[0.45em] py-[0.25em] font-mono leading-none tabular-nums ${now ? "" : "invisible"} ${className ?? ""}`}
    >
      {now ? clock(now) : "0:00AM"}
    </time>
  );
}

function Moon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-full text-[#005EFF]"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20.5 14.3A8.5 8.5 0 0 1 9.7 3.5a8.5 8.5 0 1 0 10.8 10.8Z" />
    </svg>
  );
}

function Sun() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-full text-[#FFB700]"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </svg>
  );
}
