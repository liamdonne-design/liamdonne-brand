import { playground, type PlaygroundItem } from "./playground";
import { illustrations } from "./illustration";

/**
 * The Playground feed, in three tabs: ALL (both, taken in turn), DESIGN (the
 * experiments, newest first) and ILLUSTRATION (paintings, drawings,
 * sketchbooks and films).
 */
const illustrationItems: PlaygroundItem[] = illustrations.map((il) => ({
  id: il.src
    .split("/")
    .pop()!
    .replace(/\.[^.]+$/, ""),
  title: il.alt,
  tag: il.kind,
  tools: [il.kind[0].toUpperCase() + il.kind.slice(1)],
  media: {
    type: il.video ? ("video" as const) : ("image" as const),
    src: il.src,
    width: il.w,
    height: il.h,
  },
  size: 0,
  place: { x: 0, y: 0, rotate: 0 },
}));

export { illustrationItems };
export const designItems = playground;

// ALL: design work and illustrations taken in turn, then whatever is left
// (the likes API also checks ids against it)
export const feedItems: PlaygroundItem[] = Array.from(
  { length: Math.max(designItems.length, illustrationItems.length) },
  (_, i) => [designItems[i], illustrationItems[i]],
)
  .flat()
  .filter((it): it is PlaygroundItem => Boolean(it));

export const feedIds = new Set(feedItems.map((it) => it.id));
