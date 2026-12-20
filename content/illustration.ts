/**
 * Illustration page: paintings, drawings and sketchbook pages, filtered by tab.
 * Add a piece by dropping its file in public/illustration and listing it here.
 */
export type IllustrationKind = "painting" | "drawing" | "sketchbook" | "print";

export type Illustration = {
  src: string;
  /** width / height of the file, so the grid reserves the right space */
  w: number;
  h: number;
  kind: IllustrationKind;
  alt: string;
  /** a looping video instead of a still (muted) */
  video?: boolean;
};

export const illustrationTabs: { id: "all" | IllustrationKind; label: string }[] = [
  { id: "all", label: "All" },
  { id: "painting", label: "Painting" },
  { id: "drawing", label: "Drawing" },
  { id: "sketchbook", label: "Sketchbook" },
];

const D = "/illustration";

// the order of the ILLUSTRATION tab: paintings, drawings, sketchbooks and
// films mixed so neighbouring cards differ
export const illustrations: Illustration[] = [
  { src: `${D}/pink-portrait.jpg`, w: 1050, h: 1400, kind: "painting", alt: "Painted portrait on a pink background" },
  { src: `${D}/riles-painting.mp4`, w: 360, h: 640, kind: "painting", alt: "Painting, filmed", video: true },
  { src: `${D}/seagulls.jpg`, w: 1050, h: 1400, kind: "sketchbook", alt: "Seagulls in a sketchbook" },
  { src: `${D}/ink-portrait.jpg`, w: 1050, h: 1400, kind: "drawing", alt: "Ink portrait of a seated man" },
  { src: `${D}/landes-pines.jpg`, w: 990, h: 1400, kind: "drawing", alt: "Pine forest in felt-tip pen" },
  { src: `${D}/croatia-panels.jpg`, w: 1050, h: 1400, kind: "sketchbook", alt: "Travel sketches laid out as comic panels" },
  { src: `${D}/etude-matisse-derain.jpg`, w: 525, h: 700, kind: "painting", alt: "Painted portrait of a bearded man with a pipe" },
  { src: `${D}/yellow-nude.jpg`, w: 1008, h: 1328, kind: "drawing", alt: "Life drawing in ink and yellow" },
  { src: `${D}/linocut-monkey.mp4`, w: 720, h: 1154, kind: "print", alt: "Pulling a linocut print", video: true },
  { src: `${D}/abandoned-houses.jpg`, w: 1400, h: 933, kind: "drawing", alt: "Three abandoned houses in ink" },
  { src: `${D}/landes.jpg`, w: 1138, h: 1400, kind: "painting", alt: "Painting of pine trees" },
  { src: `${D}/spider-verse.jpg`, w: 1400, h: 1128, kind: "sketchbook", alt: "Sketchbook spread after a night at the cinema" },
  { src: `${D}/river-landscape.jpg`, w: 1050, h: 1400, kind: "drawing", alt: "River landscape in ink" },
];
