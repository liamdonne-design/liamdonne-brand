import { cookies } from "next/headers";
import { feedIds } from "@/content/playground-feed";

/**
 * Playground likes, counted for everyone in an Upstash Redis database (added
 * from the Vercel dashboard: Storage → Upstash Redis, which sets the env vars
 * below). Each piece keeps the set of visitors who liked it, so a visitor
 * counts once; visitors are an anonymous random id in a cookie.
 * Without a database the API answers 503 and the feed keeps likes locally.
 */
const URL = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const TOKEN =
  process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
const COOKIE = "pg_visitor";

async function redis(commands: (string | number)[][]): Promise<unknown[]> {
  const res = await fetch(`${URL}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`redis ${res.status}`);
  const out = (await res.json()) as { result?: unknown; error?: string }[];
  return out.map((r) => r.result);
}

const key = (id: string) => `likes:${id}`;
const off = () => Response.json({ disabled: true }, { status: 503 });

/** Every piece's count, and which ones this visitor liked. */
export async function GET() {
  if (!URL || !TOKEN) return off();
  const visitor = (await cookies()).get(COOKIE)?.value;
  const ids = [...feedIds];
  const cmds = ids.flatMap((id) => [
    ["SCARD", key(id)],
    ["SISMEMBER", key(id), visitor ?? "-"],
  ]);
  try {
    const r = await redis(cmds);
    const counts: Record<string, number> = {};
    const liked: Record<string, boolean> = {};
    ids.forEach((id, i) => {
      counts[id] = Number(r[i * 2]) || 0;
      liked[id] = !!visitor && Number(r[i * 2 + 1]) === 1;
    });
    return Response.json({ counts, liked });
  } catch {
    return off();
  }
}

/** Like or unlike a piece: { id }. */
export async function POST(request: Request) {
  if (!URL || !TOKEN) return off();
  const { id } = (await request.json().catch(() => ({}))) as { id?: string };
  if (!id || !feedIds.has(id))
    return Response.json({ error: "unknown piece" }, { status: 400 });

  const jar = await cookies();
  let visitor = jar.get(COOKIE)?.value;
  if (!visitor) {
    visitor = crypto.randomUUID();
    jar.set(COOKIE, visitor, {
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      maxAge: 60 * 60 * 24 * 365 * 2,
      path: "/",
    });
  }
  try {
    const [was] = await redis([["SISMEMBER", key(id), visitor]]);
    const liked = Number(was) !== 1;
    const [, count] = await redis([
      [liked ? "SADD" : "SREM", key(id), visitor],
      ["SCARD", key(id)],
    ]);
    return Response.json({ liked, count: Number(count) || 0 });
  } catch {
    return off();
  }
}
