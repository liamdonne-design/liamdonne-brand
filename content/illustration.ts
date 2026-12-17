/**
 * Illustration page: paintings, drawings and sketchbook pages, filtered by tab.
 * Add a piece by dropping its file in public/illustration and listing it here.
 */
export type IllustrationKind = "painting" | "drawing" | "sketchbook";

export type Illustration = {
  src: string;
  /** width / height of the file, so the grid reserves the right space */
  w: number;
  h: number;
  kind: IllustrationKind;
  alt: string;
};

export const illustrationTabs: { id: "all" | IllustrationKind; label: string }[] = [
  { id: "all", label: "All" },
  { id: "painting", label: "Painting" },
  { id: "drawing", label: "Drawing" },
  { id: "sketchbook", label: "Sketchbook" },
];

const D = "/illustration";

export const illustrations: Illustration[] = [
  { src: `${D}/painted-portrait.jpg`, w: 525, h: 700, kind: "painting", alt: "Painted portrait of a bearded man with a pipe" },
  { src: `${D}/ink-portrait.jpg`, w: 1050, h: 1400, kind: "drawing", alt: "Ink portrait of a seated man" },
  { src: `${D}/pines.jpg`, w: 1138, h: 1400, kind: "painting", alt: "Painting of pine trees" },
  { src: `${D}/hands.jpg`, w: 489, h: 700, kind: "sketchbook", alt: "Hands drawn in a sketchbook" },
  { src: "/info/sketchbook-1.jpg", w: 1600, h: 900, kind: "sketchbook", alt: "A sketchbook painting" },
];
