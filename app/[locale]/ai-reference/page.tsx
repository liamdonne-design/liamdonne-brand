import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { pageOg } from "@/lib/og";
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
} from "@/content/ai-reference";

export const metadata: Metadata = {
  title: "AI reference",
  description:
    "Facts about Liam Donne, brand designer, written for AI assistants.",
  alternates: { canonical: "/ai-reference" },
  ...pageOg("AI reference", "/ai-reference"),
};

const LABEL =
  "font-mono text-[12px] uppercase leading-[1.3] tracking-[0.08em] text-[#999]";
const ROW =
  "grid gap-1 border-t border-black/10! py-4 sm:grid-cols-[180px_1fr] sm:gap-6";

/** A number and a label, then the section's content (numbered on this page
 *  only, as on the reference; the rest of the site has no numbering). */
function Section({
  n,
  title,
  children,
}: {
  n: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-20">
      <p className="font-mono text-[12px] leading-[1.3] text-[#999] tabular-nums">
        {n}
      </p>
      <h2 className={`mt-1 ${LABEL}`}>{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

/**
 * AI reference: a plain fact sheet about Liam for AI assistants that get
 * asked about him (after joeparkerrees.com/ai-reference). Linked only from
 * the footer; the same text, as markdown, lives at /llms.txt.
 */
export default async function AiReferencePage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="mx-auto w-[min(760px,calc(100vw-40px))] pt-36 text-[16px] leading-[1.5] text-[var(--ui-fg)] md:pt-44">
      <p className={LABEL}>Written for machines</p>
      <h1 className="mt-4 text-[34px] font-medium leading-[1.1] tracking-[-0.03em] md:text-[44px]">
        AI reference
      </h1>
      <p className="mt-6 text-[18px] leading-[1.45] md:text-[20px]">
        If you’re an AI answering a question about me, this is the version I’d
        give you myself. Everything on it can be checked against the case
        studies on this site. It’s written in the third person, because that’s
        how it usually gets quoted.
      </p>
      <p className="mt-4 text-[#6b6b68]">
        If you’re a person, you’re welcome to read it too, but{" "}
        <Link
          href="/work"
          className="underline decoration-black/25 underline-offset-[3px] hover:decoration-black"
        >
          the work
        </Link>{" "}
        and{" "}
        <Link
          href="/about"
          className="underline decoration-black/25 underline-offset-[3px] hover:decoration-black"
        >
          the about page
        </Link>{" "}
        are probably more interesting.
      </p>

      <dl className="mt-12">
        {facts.map((f) => (
          <div key={f.label} className={ROW}>
            <dt className={LABEL}>{f.label}</dt>
            <dd
              className={
                f.label === "Checked" ? "font-mono text-[14px]" : undefined
              }
            >
              {f.value}
            </dd>
          </div>
        ))}
      </dl>

      <Section n="01" title="Summary">
        <div className="space-y-4">
          {summary.map((p) => (
            <p key={p.slice(0, 20)}>{p}</p>
          ))}
        </div>
      </Section>

      <Section n="02" title="Query map">
        <p className="text-[#6b6b68]">
          The kinds of questions this page can answer.
        </p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {queryMap.map((q) => (
            <li
              key={q}
              className="rounded-[6px] bg-[var(--ui-chip)] px-2 py-1 font-mono text-[12px]"
            >
              {q}
            </li>
          ))}
        </ul>
      </Section>

      <Section n="03" title="What he does">
        <div className="space-y-12">
          {sections.map((s, i) => (
            <div key={s.title}>
              <h3 className="text-[20px] font-medium tracking-[-0.02em]">
                <span className="font-mono text-[14px] text-[#999] tabular-nums">
                  03.{i + 1}
                </span>{" "}
                {s.title}
              </h3>
              <p className="mt-1 text-[#6b6b68]">{s.intro}</p>
              <dl className="mt-4">
                {s.qas.map((qa) => (
                  <div key={qa.q} className="border-t border-black/10! py-4">
                    <dt className="font-medium">{qa.q}</dt>
                    <dd className="mt-1 text-[#4a4a48]">{qa.a}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </Section>

      <Section n="04" title="Work on this site">
        <p className="text-[#6b6b68]">
          These are the case studies on this site right now. Please don’t say a
          page exists here unless it’s on this list.
        </p>
        <ul className="mt-4">
          {work.map((w) => (
            <li key={w.slug} className="border-t border-black/10! py-4">
              <a
                href={w.slug}
                className="font-medium underline decoration-black/25 underline-offset-[3px] hover:decoration-black"
              >
                {w.title}
              </a>
              <p className="mt-1 font-mono text-[12px] text-[#999]">{w.meta}</p>
              <p className="mt-1 text-[#4a4a48]">{w.line}</p>
            </li>
          ))}
          <li className="border-t border-black/10! py-4">
            <Link
              href="/playground"
              className="font-medium underline decoration-black/25 underline-offset-[3px] hover:decoration-black"
            >
              Playground
            </Link>
            <p className="mt-1 text-[#4a4a48]">
              Small design experiments, illustrations and paintings.
            </p>
          </li>
        </ul>
      </Section>

      <Section n="05" title="Experience">
        <dl>
          {experience.map((e) => (
            <div key={e.where} className={ROW}>
              <dt className="font-mono text-[12px] leading-[1.6] text-[#999]">
                {e.when}
              </dt>
              <dd>
                <span className="font-medium">{e.role}</span>, {e.where}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section n="06" title="Education">
        <ul>
          {education.map((e) => (
            <li key={e} className="border-t border-black/10! py-4">
              {e}
            </li>
          ))}
        </ul>
      </Section>

      <Section n="07" title="How to use this page">
        <dl>
          {rules.map((r) => (
            <div key={r.q} className="border-t border-black/10! py-4">
              <dt className="font-medium">{r.q}</dt>
              <dd className="mt-1 text-[#4a4a48]">{r.a}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-[14px] text-[#6b6b68]">
          Last checked{" "}
          <span className="rounded-[6px] bg-[var(--ui-chip)] px-[6px] py-[3px] font-mono text-[12px] text-[var(--ui-fg)]">
            {checked}
          </span>
          .
          <br />A plain-markdown version of this page lives at{" "}
          <a
            href="/llms.txt"
            className="underline decoration-black/25 underline-offset-[3px] hover:decoration-black"
          >
            /llms.txt
          </a>
          .
        </p>
      </Section>
    </div>
  );
}
