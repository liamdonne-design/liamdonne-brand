import { playground, type PlaygroundItem } from "./playground";
import { illustrations } from "./illustration";

/**
 * Everything on the Playground feed, newest first (the RECENT order): the
 * experiments, then the paintings, drawings and sketchbook pages as images,
 * tagged with their kind. Reorder this list to change what RECENT shows.
 */
export const feedItems: PlaygroundItem[] = [
  ...playground,
  ...illustrations.map((il) => ({
    id: il.src
      .split("/")
      .pop()!
      .replace(/\.[^.]+$/, ""),
    title: il.alt,
    tag: il.kind,
    tools: [il.kind[0].toUpperCase() + il.kind.slice(1)],
    media: { type: "image" as const, src: il.src, width: il.w, height: il.h },
    size: 0,
    place: { x: 0, y: 0, rotate: 0 },
  })),
];

export const feedIds = new Set(feedItems.map((it) => it.id));
