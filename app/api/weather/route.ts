/**
 * Bordeaux's weather right now, for the sky icon on About. Asked from the
 * server (Open-Meteo, free, no key) so visitors' browsers never call a third
 * party, and cached 15 minutes by Vercel's CDN: one call per quarter hour,
 * whatever the traffic.
 */
const SOURCE =
  "https://api.open-meteo.com/v1/forecast?latitude=44.8378&longitude=-0.5792&current=weather_code&timezone=Europe%2FParis";

export type Weather =
  "clear" | "partly" | "cloudy" | "fog" | "rain" | "snow" | "storm";

/** WMO weather codes, as Open-Meteo sends them, grouped into the icons we draw */
function group(code: number): Weather {
  if (code <= 1) return "clear";
  if (code === 2) return "partly";
  if (code === 3) return "cloudy";
  if (code === 45 || code === 48) return "fog";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 95) return "storm";
  return "rain"; // drizzle, rain, freezing rain, showers
}

export async function GET() {
  try {
    const res = await fetch(SOURCE, { next: { revalidate: 900 } });
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()) as { current?: { weather_code?: number } };
    const code = data.current?.weather_code;
    if (typeof code !== "number") throw new Error("no code");
    return Response.json(
      { weather: group(code) },
      {
        headers: {
          "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600",
        },
      },
    );
  } catch {
    // no weather: the icon falls back to a plain sun or moon
    return Response.json({ weather: null }, { status: 503 });
  }
}
