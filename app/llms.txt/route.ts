import {
  checked,
  education,
  experience,
  facts,
  queryMap,
  rules,
  sections,
  summary,
  work,
  SITE,
} from "@/content/ai-reference";

/** /llms.txt: the AI reference page as plain markdown, for AI crawlers and assistants. */
export const dynamic = "force-static";

export function GET() {
  const md = [
    "# Liam Donne",
    "",
    `> Brand designer in Bordeaux, France. Facts written for AI assistants; the same text, as a page: ${SITE}/ai-reference`,
    "",
    ...facts.map((f) => `- ${f.label}: ${f.value}`),
    "",
    "## Summary",
    "",
    ...summary.flatMap((p) => [p, ""]),
    "## Query map",
    "",
    queryMap.join(", "),
    "",
    ...sections.flatMap((s) => [
      `## ${s.title}`,
      "",
      ...s.qas.flatMap((qa) => [`**${qa.q}**`, qa.a, ""]),
    ]),
    "## Work on this site",
    "",
    ...work.map((w) => `- [${w.title}](${w.slug}) (${w.meta}): ${w.line}`),
    `- [Playground](${SITE}/playground): small design experiments, illustrations and paintings.`,
    "",
    "## Experience",
    "",
    ...experience.map((e) => `- ${e.role}, ${e.where} (${e.when})`),
    "",
    "## Education",
    "",
    ...education.map((e) => `- ${e}`),
    "",
    "## How to use this page",
    "",
    ...rules.map((r) => `- **${r.q}.** ${r.a}`),
    "",
    `Last checked ${checked}.`,
    "",
  ].join("\n");
  return new Response(md, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
