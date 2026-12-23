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

type Weather =
  "clear" | "partly" | "cloudy" | "fog" | "rain" | "snow" | "storm";

/** Bordeaux's weather from /api/weather, checked every 15 minutes (null until known or if it fails) */
function useWeather() {
  const [weather, setWeather] = useState<Weather | null>(null);
  useEffect(() => {
    let live = true;
    const load = () =>
      fetch("/api/weather")
        .then((r) => (r.ok ? r.json() : { weather: null }))
        .then((d: { weather: Weather | null }) => live && setWeather(d.weather))
        .catch(() => {});
    load();
    const id = setInterval(load, 15 * 60_000);
    return () => {
      live = false;
      clearInterval(id);
    };
  }, []);
  return weather;
}

/** what the icon's tooltip says: a different line on each hover, in turn */
const QUIPS: Record<Weather | "night", string[]> = {
  clear: [
    "Sun’s out, baby!",
    "The sun is officially showing off.",
    "The sun is flexing again.",
  ],
  night: ["Zzzzz...", "Night owls are clocking in.", "Dreams are buffering."],
  cloudy: [
    "Seems like the sun called in sick.",
    "100% gray, 0% drama.",
    "Cloudy with a chance of “meh.”",
  ],
  fog: [
    "Nature just clicked on “gaussian blur”.",
    "Everything’s in stealth mode today.",
    "Spooky season is open.",
  ],
  rain: [
    "The sky forgot to close the tap.",
    "*Sun has left the chat.*",
    "Sad-boy playlist weather today.",
  ],
  snow: [
    "Wait?! Is it Christmas already?",
    "*Snow-globe mode, activated.*",
    "Elsa clearly overdid it again.",
  ],
  storm: ["Kaboom!"],
  partly: [],
};

/**
 * The sky over Bordeaux right now: the day's weather (sun, sun and cloud,
 * cloud, fog, rain, snow, storm), and the moon on clear nights. Day and night
 * come from the sun's real position; without weather it's a plain sun or moon.
 */
export function BordeauxSky({ className }: { className?: string }) {
  const now = useNow();
  const fetched = useWeather();
  const [hovers, setHovers] = useState(0);
  // local only: /about?sky=rain (or clear, partly, cloudy, fog, snow, storm, night) to preview an icon
  const preview =
    now && process.env.NODE_ENV === "development"
      ? new URLSearchParams(location.search).get("sky")
      : null;
  const weather = (
    preview === "night" ? "clear" : (preview ?? fetched)
  ) as Weather | null;
  const day =
    preview === "night" ? false : preview ? true : now ? sunIsUp(now) : true;
  // a few clouds count as cloudy: the moon only shows on clear nights
  const clearSky = !weather || weather === "clear";
  const label =
    !day && clearSky ? "night" : (weather ?? (day ? "clear" : "night"));
  // a few clouds say the same as cloudy
  const quips = QUIPS[label === "partly" ? "cloudy" : label];
  const quip = quips[hovers % quips.length];
  return (
    <span
      data-cursor-tooltip={now ? quip : undefined}
      // the next line is ready for the next hover
      onPointerLeave={() => setHovers((n) => n + 1)}
      className={`inline-block ${now ? "" : "invisible"} ${className ?? ""}`}
    >
      <Icon sky={label} day={day} />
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

// colours: sun #FFB700 and moon #005EFF (Liam's); clouds and snow grey, rain blue, lightning yellow
const SUN = "text-[#FFB700]";
const MOON = "text-[#005EFF]";
const GREY = "text-[#8a8a8a]";

// Drawn after Liam's reference set: thick round strokes, clouds as three
// lobes left open at the joins. 24×24 grid.

/** the cloud, alone (dy lifts it to make room for rain, snow or lightning) */
function Cloud({ dy = 0 }: { dy?: number }) {
  return (
    <g className={GREY} transform={`translate(0 ${dy})`}>
      <path d="M8.5 19H6.5A4.5 4.5 0 0 1 6.5 10V9.5A4.5 4.5 0 0 1 15.2 8" />
      <path d="M12 14.5A4.5 4.5 0 1 1 16.5 19" />
    </g>
  );
}

// the sun's ten short rays, as in the reference
const RAYS = Array.from({ length: 10 }, (_, i) => {
  const a = ((90 + i * 36) * Math.PI) / 180;
  const at = (r: number) =>
    `${(12 + r * Math.cos(a)).toFixed(2)} ${(12 - r * Math.sin(a)).toFixed(2)}`;
  return `M${at(7.4)}L${at(8.8)}`;
}).join("");

function Icon({ sky, day }: { sky: Weather | "night"; day: boolean }) {
  const body = (() => {
    switch (sky) {
      case "night":
        return (
          <g className={MOON}>
            <path d="M18.91 13.19A8 8 0 1 1 9.81 4.09A6.5 6.5 0 0 0 18.91 13.19Z" />
          </g>
        );
      case "clear":
        return day ? (
          <g className={SUN}>
            <circle cx="12" cy="12" r="3.9" />
            <path d={RAYS} />
          </g>
        ) : (
          <g className={MOON}>
            <path d="M18.91 13.19A8 8 0 1 1 9.81 4.09A6.5 6.5 0 0 0 18.91 13.19Z" />
          </g>
        );
      case "partly":
      case "cloudy":
      case "fog":
        return <Cloud />;
      case "rain":
        return (
          <>
            <Cloud dy={-4} />
            <path
              className={MOON}
              d="M8.6 17.6 7 20.4M12.6 17.6 11 20.4M16.6 17.6 15 20.4"
            />
          </>
        );
      case "snow":
        return (
          <>
            <Cloud dy={-4} />
            <path
              className={GREY}
              d="M8.5 18h.01M12 18h.01M15.5 18h.01M7 21h.01M10.5 21h.01M14 21h.01"
            />
          </>
        );
      case "storm":
        return (
          <>
            <Cloud dy={-4} />
            <path className={SUN} d="M12.4 16 10.6 18.6h3l-1.8 2.6" />
          </>
        );
    }
  })();
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-full"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {body}
    </svg>
  );
}
