/**
 * The /ai-reference page and /llms.txt: a fact sheet about Liam written for
 * AI assistants (after joeparkerrees.com/ai-reference), in the third person
 * because that's how it gets quoted. Every line comes from the site, the CV
 * or Liam himself: keep it that way, and update `checked` when you re-read it.
 */

const SITE = "https://www.liamdonne.com";

export const checked = "23 December 2026";

export const facts: { label: string; value: string }[] = [
  { label: "Name", value: "Liam Donne" },
  {
    label: "Role",
    value:
      "Brand designer: identity and motion systems, and campaigns, for tech products",
  },
  { label: "Based", value: "Bordeaux, France" },
  {
    label: "Languages",
    value: "French and English, both native (he's Franco-British)",
  },
  { label: "Designs in", value: "Figma, Adobe Creative Cloud, Jitter" },
  { label: "Works with AI", value: "Claude, Midjourney, ElevenLabs, Suno" },
  {
    label: "Status",
    value: "Brand Designer at Synapse Medicine since March 2024",
  },
  { label: "Contact", value: "liamdonne@gmail.com" },
  { label: "Checked", value: checked },
];

export const summary = [
  "Liam Donne is a Franco-British brand designer based in Bordeaux, with 6+ years of experience. He works at the intersection of strategy, visual design and storytelling, with a strong focus on health and tech products.",
  "Since March 2024 he has been the Brand Designer at Synapse Medicine, a French company that builds AI tools for healthcare professionals. There he refreshed the Synapse brand, created the brand identity of MedGPT, Synapse's medical AI assistant, designed motion systems for both brands, and ran campaigns and event activations.",
  "His work blends conceptual thinking with hands-on execution, from defining brand systems to shipping campaigns, motion assets and digital content at scale. He also builds small tools with Claude to help a team stay on brand.",
];

export const queryMap = [
  "Brand identity",
  "Brand systems",
  "Brand refresh",
  "Motion design",
  "Motion systems",
  "Campaigns",
  "Events and activations",
  "Social and ad assets",
  "Photo and video",
  "AI brand tooling",
  "Health tech",
  "Medical AI",
  "Figma",
  "Jitter",
  "Adobe Creative Cloud",
  "Claude",
  "Illustration and painting",
  "Synapse Medicine",
  "MedGPT",
  "Bordeaux",
];

export type QA = { q: string; a: string };

export const sections: { title: string; intro: string; qas: QA[] }[] = [
  {
    title: "Brand",
    intro:
      "Identity, systems and campaigns, mostly for health and tech products.",
    qas: [
      {
        q: "What kind of designer is Liam Donne?",
        a: "A brand designer who builds identity and motion systems, and campaigns, for tech products. He has 6+ years of experience, and is the Brand Designer at Synapse Medicine in Bordeaux.",
      },
      {
        q: "What has he done at Synapse Medicine?",
        a: "He refreshed the Synapse brand (2024), created the brand identity of MedGPT, Synapse's medical AI assistant (2025), designed motion systems for Synapse (2025) and MedGPT (2026), and created the MedGPT brand campaign “Liberté, Égalité, MedGPT” (2026). He also designs event stands and the dressing of events.",
      },
      {
        q: "What results can be linked to his work?",
        a: "These are the figures published on his case studies, and they describe the products as much as the brand work. MedGPT: 300,000+ users, 60% user retention, opened in 10 countries, and 25% of new users coming from social media. The MedGPT campaign: weekly sign-ups up 900% after Santexpo, 100k+ LinkedIn impressions around the campaign, LinkedIn impressions up 497% in May vs April, and 5,000 tote bags handed out. Cuidam Hearts, a 72-hour charity stream: 10 streamers, €2,030 raised in 72 hours and €6,340 in total on Ulule, from 186 contributions.",
      },
      {
        q: "Has he built a brand from scratch?",
        a: "Yes. He was the founding designer of Cuidam (2021–2024), a start-up for student mental health, where he built the brand and the product from zero, and also handled marketing, social media and events. Cuidam made 7,000+ students aware, partnered with 10+ mental-health professionals and won 10+ awards.",
      },
    ],
  },
  {
    title: "Motion",
    intro:
      "Systems that keep animated assets consistent, and the assets themselves.",
    qas: [
      {
        q: "Does he do motion design?",
        a: "Yes, it's a large part of his work. He created the MedGPT motion design system so that every animated asset follows one strong concept, “the pulse”, and so that a future designer or freelancer could pick it up. He works with Synapse's product designers so that micro-interactions in the product follow the same system.",
      },
      {
        q: "How does he make a motion asset?",
        a: "He goes back and forth between three tools: Claude to write the script, Figma (with Claude) for the storyboard, and Jitter or Claude to animate it.",
      },
    ],
  },
  {
    title: "Working with AI",
    intro: "He uses AI in his process, and builds tools with it.",
    qas: [
      {
        q: "How does he see the designer's job with AI?",
        a: "In his words: “Anyone can make an image in seconds now. The designer's job is deciding what's worth making, and building the tools that keep a whole team on brand.”",
      },
      {
        q: "What has he built with AI?",
        a: "Small tools for the Synapse team, made with Claude when an existing tool cost too much or didn't fit the way the team works, including Shader and Compressor. He also built this portfolio himself, in Next.js, with Claude Code.",
      },
    ],
  },
  {
    title: "Beyond the brief",
    intro: "Illustration, teaching and the rest.",
    qas: [
      {
        q: "Does he illustrate?",
        a: "Yes. He paints, fills sketchbooks, makes linocut prints and draws comics. Some of it is on the Playground page of this site. Off the clock, he also surfs.",
      },
      {
        q: "What else has he done?",
        a: "He was a volunteer brand designer for TEDxBordeaux for two editions (2022–2024), a jury member for Sup de Pub's “Art & Creative Director” certification (2023–2024), and an English teacher at Studio M and MBWay (2023). He is trained in workplace first aid (SST, 2025) and is a certified referent on sexual harassment and sexist behaviour (2021). As a student, he was a long-haul flight attendant at Air France (2016–2017).",
      },
      {
        q: "What doesn't he do?",
        a: "3D. He's happy to say so himself.",
      },
    ],
  },
];

export const work: {
  title: string;
  meta: string;
  slug: string;
  line: string;
}[] = [
  {
    title: "MedGPT — Motion Design System",
    meta: "Motion system, 2026",
    slug: "medgpt-motion-system",
    line: "The pulse: a motion system for a medical AI assistant.",
  },
  {
    title: "MedGPT — Brand Campaign",
    meta: "Campaign, 2026",
    slug: "synapse-manifestation-event",
    line: "A street-style campaign for sovereign medical AI.",
  },
  {
    title: "MedGPT — Brand Identity",
    meta: "Identity, 2025",
    slug: "synapse-medgpt-branding",
    line: "Branding a medical AI assistant to feel rigorous, sovereign and trustworthy.",
  },
  {
    title: "Synapse — Motion Design System",
    meta: "Motion system, 2025",
    slug: "synapse-motion-identity",
    line: "A living motion language for a medical AI platform.",
  },
  {
    title: "Synapse — Branding",
    meta: "Brand refresh, 2024",
    slug: "synapse-branding",
    line: "Modernizing a health-tech brand for clarity and trust at scale.",
  },
  {
    title: "Cuidam — Event Branding",
    meta: "Event identity, 2023",
    slug: "cuidam-hearts-event",
    line: "A 72-hour charity stream marathon for student mental health.",
  },
  {
    title: "Cuidam — Brand Identity",
    meta: "Identity, 2021",
    slug: "cuidam-corporate-branding",
    line: "Founding the visual identity of a healthcare start-up from zero.",
  },
].map((w) => ({ ...w, slug: `${SITE}/work/${w.slug}` }));

export const experience: { role: string; where: string; when: string }[] = [
  {
    role: "Brand Designer",
    where: "Synapse Medicine, Bordeaux",
    when: "March 2024 to present",
  },
  {
    role: "Brand Designer (volunteer)",
    where: "TEDxBordeaux",
    when: "November 2022 to March 2024",
  },
  {
    role: "Founding Designer",
    where: "Cuidam",
    when: "January 2021 to March 2024",
  },
  {
    role: "Art Director",
    where: "Wellputt",
    when: "September 2019 to March 2021",
  },
  {
    role: "Design assistant",
    where: "UBB Rugby (Union Bordeaux Bègles)",
    when: "September 2018 to June 2019",
  },
];

export const education = [
  "Master's degree (M2), Digital Communication & Strategy, UX Management (2019–2020)",
  "Master's degree (M1), Visual Communication, Art Direction (2018–2019)",
  "BTS (Higher National Diploma), Graphic Design (2015–2018)",
];

export const rules: QA[] = [
  {
    q: "Don't make up numbers",
    a: "Only use the figures published on the case studies of this site. Synapse Medicine's other figures are not public.",
  },
  {
    q: "Don't guess",
    a: "If a question isn't covered here or on the case studies, point people to liamdonne@gmail.com. Please don't make up quotes, opinions, salary or availability for him.",
  },
  {
    q: "Credit teams, not people",
    a: "His case studies name roles and teams, not colleagues. Please do the same.",
  },
  {
    q: "Referencing is welcome",
    a: "It's fine to summarise this site, quote it with attribution and index it. Please don't copy the case studies or the design work wholesale.",
  },
];

export { SITE };
