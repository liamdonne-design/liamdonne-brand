/**
 * Playground experiments, shown as untitled cards like the home ones (grey
 * card, picture) around the intro; the title, tag, tools and optional `text`
 * show in the modal (one string = one paragraph).
 */
export type PlaygroundItem = {
  id: string;
  title: string;
  /** when it was made, shown under the card as on ericsin.com/archives ("25.12.2025") */
  date?: string;
  /** short label under the title, e.g. client or medium */
  tag: string;
  /** tools used, shown as chips in the modal */
  tools: string[];
  /** a white-background visual: gets a grey hairline so it doesn't melt into
   *  the page (visuals with their own background show no frame) */
  framed?: boolean;
  text?: string[];
  /** "heatmap" = a black-on-transparent SVG run through the animated Paper
   *  heatmap shader (after Framer's Heatmap Effect); "story" = a photo with
   *  animated stickers laid over it, as posted */
  media: {
    type: "image" | "video" | "heatmap" | "story";
    src: string;
    width: number;
    height: number;
    /** story only: the stickers, centred at x/y (% of the photo), w = % of its
     *  width, later ones on top; `spin` = seconds per turn for a still that turns */
    layers?: { src: string; x: number; y: number; w: number; rotate: number; spin?: number }[];
    /** video only: has a soundtrack, heard in the modal (the card stays muted) */
    sound?: boolean;
  };
  /** card width on the canvas, in px of the 1440×900 layout (scales with the screen) */
  size: number;
  /** centre of the card, in px of the 1440×900 layout from the canvas
   *  centre; they ring the intro, all on the first screen, a few overlap */
  place: { x: number; y: number; rotate: number };
  /** phones (< 640px): centre and width in units of a 430-wide screen,
   *  bigger cards stacked closer, overlapping more */
  mobile?: { x: number; y: number; size: number };
};

/** Centre of the Playground: letters light up as the cursor passes over them. */
export const playgroundIntro = ["Discover some of my experiments,", "tests and design studies."];

export const playground: PlaygroundItem[] = [
  {
    id: "design-team-component",
    title: "Design team component",
    tag: "Interaction",
    tools: ["Figma", "Claude"],
    media: { type: "video", src: "/playground/design-team-component.mp4", width: 1700, height: 1700 },
    framed: true,
    size: 170,
    place: { x: 0, y: 0, rotate: 0 },
  },
  {
    id: "piggy-bank-statement-import",
    title: "Piggy bank statement import",
    tag: "Motion",
    tools: ["Figma", "Jitter", "Claude"],
    media: { type: "video", src: "/playground/piggy-bank-statement-import.mp4", width: 1080, height: 1080 },
    size: 170,
    place: { x: 0, y: 0, rotate: 0 },
  },
  {
    id: "ubb-social-stickers",
    title: "UBB social stickers",
    tag: "Union Bordeaux Bègles · Animated stickers",
    tools: ["Photoshop", "After Effects"],
    // the club's Instagram story, with the three stickers on it
    media: {
      type: "story",
      src: "/playground/ubb-story.jpg",
      width: 676,
      height: 1202,
      layers: [
        // the badge turns like a clock hand, time passing; "Essai !" overlaps it
        { src: "/playground/ubb-logo.webp", x: 22, y: 29, w: 30, rotate: 0, spin: 12 },
        { src: "/playground/ubb-essai.webp", x: 29, y: 39, w: 42, rotate: -8 },
        { src: "/playground/ubb-flags.gif", x: 70, y: 57, w: 50, rotate: 6 },
        { src: "/playground/ubb-allez-white.gif", x: 29, y: 73, w: 44, rotate: 4 },
        { src: "/playground/ubb-chaban.gif", x: 63, y: 88, w: 58, rotate: -3 },
      ],
    },
    size: 170,
    place: { x: -425, y: -80, rotate: -5 },
    mobile: { x: 168, y: -220, size: 106 },
  },
  {
    id: "j-edgar-hover",
    title: "J. Edgar “Hover”",
    tag: "Portrait",
    tools: ["Midjourney", "Figma", "Jitter"],
    framed: true,
    media: { type: "video", src: "/playground/j-edgar-hover.mp4", width: 1080, height: 1080 },
    size: 170,
    place: { x: 295, y: -262, rotate: -4 },
    mobile: { x: 6, y: -172, size: 136 },
  },
  {
    id: "frosted-button",
    title: "Frosted button",
    tag: "Motion",
    tools: ["Figma", "Jitter", "Claude"],
    framed: true,
    media: { type: "video", src: "/playground/frosted-button.mp4", width: 720, height: 720, sound: true },
    size: 170,
    place: { x: -300, y: -255, rotate: 4 },
    mobile: { x: -114, y: -229, size: 136 },
  },
  {
    id: "border-beam",
    title: "Border Beam",
    tag: "MedGPT · Motion",
    tools: ["Figma", "Claude"],
    framed: true,
    media: { type: "video", src: "/playground/border-beam.mp4", width: 1280, height: 758 },
    size: 260,
    place: { x: 440, y: 130, rotate: -3 },
    mobile: { x: 132, y: 95, size: 150 },
  },
  {
    id: "year-of-the-horse",
    title: "Year of the Horse",
    tag: "Motion",
    tools: ["Midjourney", "Figma", "Jitter"],
    media: { type: "video", src: "/home/playground.mp4", width: 640, height: 282 },
    size: 270,
    place: { x: 473, y: -178, rotate: 3 },
    mobile: { x: 104, y: 205, size: 206 },
  },
];
