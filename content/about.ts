import type { Localized } from "./projects";

const L = (en: string, fr?: string): Localized => ({ en, fr: fr ?? en });

export const bio = {
  short: L(
    "Brand & visual designer with 6+ years of experience living in Bordeaux. Surfboards and sketchbooks are my go-to side gigs. Currently working @Synapse Medicine.",
    "Designer de marque & visuel avec 6+ ans d'expérience, basé à Bordeaux. Les planches de surf et les carnets de croquis sont mes activités favorites. Actuellement @Synapse Medicine."
  ),
  long: [
    L(
      "I'm a Franco-British brand designer working at the intersection of strategy, visual design and storytelling, with a strong focus on health and tech products. I design brand identities and visual systems that help complex platforms feel clear, credible and human by aligning visual language, tone and motion across touchpoints.",
      "Je suis un designer de marque franco-britannique travaillant à la croisée de la stratégie, du design visuel et du storytelling, avec un fort accent sur les produits de santé et de tech. Je conçois des identités de marque et des systèmes visuels qui rendent des plateformes complexes claires, crédibles et humaines, en alignant langage visuel, ton et motion sur tous les points de contact."
    ),
    L(
      "My work blends strong conceptual thinking with hands-on execution, from defining brand systems to shipping campaigns, motion assets and digital content at scale. I believe good design isn't decoration — it's a tool to build trust, reduce complexity and support meaningful products.",
      "Mon travail associe une pensée conceptuelle forte à une exécution concrète, de la définition de systèmes de marque à la livraison de campagnes, d'assets motion et de contenus digitaux à grande échelle. Je crois que le bon design n'est pas une décoration — c'est un outil pour bâtir la confiance, réduire la complexité et soutenir des produits qui comptent."
    ),
  ],
};

export type Experience = {
  company: string;
  role: Localized;
  start: string;
  end: Localized | null; // null => "Present"
  /** Experience list: white logo on a square of the brand's colour.
   *  `whiten` turns a dark logo file white; `cover` = the file is already the
   *  whole square (logo and background). */
  logo?: { src: string; bg: string; whiten?: boolean; cover?: boolean; size?: string };
};

export const experience: Experience[] = [
  { company: "Synapse Medicine", role: L("Brand Designer", "Designer de marque"), start: "03/24", end: null, logo: { src: "/clients/synapse-icon.png", bg: "linear-gradient(135deg, #00A0FF 0%, #0031FF 100%)", whiten: true, size: "50%" } },
  { company: "TEDxBordeaux", role: L("Brand Designer (Volunteer)", "Designer de marque (bénévole)"), start: "11/22", end: L("03/24"), logo: { src: "/clients/tedx-white.png", bg: "#000000", size: "80%" } },
  { company: "Cuidam", role: L("Founding Designer", "Designer fondateur"), start: "01/21", end: L("03/24"), logo: { src: "/clients/cuidam.png", bg: "#8071D2", cover: true } },
  { company: "Wellputt", role: L("Art Director", "Directeur artistique"), start: "09/19", end: L("03/21"), logo: { src: "/clients/wellputt.svg", bg: "#111111", cover: true } },
  { company: "UBB Rugby", role: L("Design assistant", "Assistant design"), start: "09/18", end: L("06/19"), logo: { src: "/clients/ubb-badge.jpg", bg: "#6A1A33", cover: true } },
];

export const tools = [
  "Figma",
  "Adobe CC (Ps / Ai / Pr / Ae)",
  "Jitter",
  "Midjourney",
  "Webflow",
  "Notion",
  "ChatGPT",
  "Perplexity",
  "Claude",
];

export const skills: Localized[] = [
  L("Health branding", "Branding santé"),
  L("Brand systems", "Systèmes de marque"),
  L("Motion design"),
  L("Visual identity", "Identité visuelle"),
  L("Creative direction", "Direction créative"),
  L("Video storytelling", "Storytelling vidéo"),
  L("Digital campaigns", "Campagnes digitales"),
  L("Generative AI", "IA générative"),
  L("Design consistency", "Cohérence de design"),
  L("Scalable assets", "Assets scalables"),
];

/** Brands Liam has worked for (Info page logo wall). `invert` = a white
 *  logo file, flipped to dark so it reads on the light page. */
export const clients: { name: string; logo: string; invert?: boolean }[] = [
  { name: "Synapse Medicine", logo: "/clients/synapse.svg" },
  { name: "Vocca", logo: "/clients/vocca.svg" },
  { name: "Hôpital Suburbain du Bouscat", logo: "/clients/hopital-bouscat.png" },
  { name: "E.Leclerc", logo: "/clients/leclerc.svg" },
  { name: "Union Bordeaux Bègles", logo: "/clients/ubb.svg" },
  { name: "Sup de Pub", logo: "/clients/supdepub.svg" },
  { name: "Wellputt", logo: "/clients/wellputt.png", invert: true },
  { name: "Billabong", logo: "/clients/billabong.svg" },
];

/** Info logo wall: the companies I worked at, then the clients I worked for,
 *  all in ink. `height` evens out the optical size: 19 × (4 / visible ratio)^0.6
 *  × the file's own vertical padding (a 4:1 logo is 19px tall; wide ones a
 *  little smaller than equal area). Healthcie, wide and heavy, is set by eye. */
export const logoWall: { name: string; logo: string; height: number }[] = [
  { name: "Synapse Medicine", logo: "/clients/synapse.svg", height: 18 },
  { name: "TEDxBordeaux", logo: "/clients/tedx-white.png", height: 25 },
  { name: "Wellputt", logo: "/clients/wellputt.png", height: 19 },
  { name: "Mahelene", logo: "/clients/mahelene.svg", height: 14 },
  { name: "Healthcie", logo: "/clients/healthcie.svg", height: 15 },
  { name: "Vocca", logo: "/clients/vocca.svg", height: 19 },
  { name: "Hôpital Suburbain du Bouscat", logo: "/clients/hopital-bouscat.png", height: 36 },
  { name: "E.Leclerc", logo: "/clients/leclerc.svg", height: 21 },
  { name: "Sup de Pub", logo: "/clients/supdepub.svg", height: 17 },
  { name: "Billabong", logo: "/clients/billabong.svg", height: 26 },
];

export const socials = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/liam-donne/" },
];

export const contactEmail = "liamdonne@gmail.com";

/** Medium profile — shown on the home footer. */
export const mediumProfile = "https://medium.com/@liamdonne_59272";
