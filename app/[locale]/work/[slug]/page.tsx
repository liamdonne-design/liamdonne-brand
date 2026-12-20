import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, type Locale } from "@/i18n/routing";
import {
  companies,
  getAdjacentProject,
  getPreviousProject,
  getProject,
  projects,
  resolveStory,
  t,
  type Localized,
  VISUAL_TO_COME,
} from "@/content/projects";
import { MediaBlock } from "@/components/Media";
import { MediaGrid, Paragraphs, StorySections, TakeawaysBox } from "@/components/Story";
import ProjectNavCard from "@/components/ProjectNavCard";
import MediumButton from "@/components/MediumButton";
import { mediumProfile } from "@/content/about";
import PrevNextNav from "@/components/PrevNextNav";
import StatTicker from "@/components/StatTicker";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    projects.map((p) => ({ locale, slug: p.slug }))
  );
}

// ui-haze: a soft page-colour halo so the dot field never lights up behind small text
const LABEL = "ui-haze w-fit font-mono text-[11px] uppercase tracking-[0.14em] text-[#999]";

/** One header fact: a mono label over a stack of lines. */
function Fact({ label, lines }: { label: string; lines: string[] }) {
  return (
    <div className="ui-haze w-fit">
      <dt className={LABEL}>{label}</dt>
      <dd className="mt-3 text-[15px] leading-[1.45] text-[#1f1f1f]">
        {lines.map((l) => (
          // figures (years, dates) in mono, like every number on the site
          <span key={l} className={/^[\d\s–—\-/]+(now|Present)?$/.test(l) ? "block font-mono text-[14px]" : "block"}>
            {l}
          </span>
        ))}
      </dd>
    </div>
  );
}

/**
 * Case study: title top-left, then Scope / Year / Industry, one big
 * visual that sums the project up, the overview, and the story section by
 * section (mono label left, text right, visuals under it).
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  const title = t(project.title, locale);
  const description = t(project.summary, locale);
  // 1200×630, cropped from the project's header visual (public/og)
  const image = { url: `/og/${slug}.jpg`, width: 1200, height: 630, alt: title };
  return {
    title,
    description,
    alternates: { canonical: `/work/${slug}` },
    openGraph: { type: "article", title: `${title} — Liam Donne`, description, url: `/work/${slug}`, images: [image] },
    twitter: { card: "summary_large_image", title: `${title} — Liam Donne`, description, images: [image.url] },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const project = getProject(slug);
  if (!project) notFound();

  const tp = await getTranslations("Project");
  const next = getAdjacentProject(slug);
  const previous = getPreviousProject(slug);
  const story = resolveStory(project, locale);
  // the closing section, when it is the "Takeaways"
  const takeaways = story.at(-1)?.title === "Takeaways" ? story.at(-1) : undefined;
  const lines = (xs: Localized[]) => xs.map((x) => t(x, locale));
  // years in the role at that company, e.g. "2024–Present", "2021–2024"
  const tenure = companies.find((c) => c.slugs.includes(slug))?.years.replace("now", "Present");

  return (
    <article className="mx-auto w-full max-w-[1376px] px-4 pt-[64px] sm:px-[71px] md:pt-[88px]">
      {/* ---------------- HEADER ---------------- */}
      <header>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <h1 className="text-[40px] font-medium leading-[1.05] tracking-[-0.04em] text-[#1f1f1f] md:text-[52px]">
            {t(project.title, locale)}
          </h1>
          {/* the project's article on Medium; the profile until it has one */}
          <MediumButton href={project.medium ?? mediumProfile} />
        </div>
        <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-8 border-t border-black/10! pt-8 md:grid-cols-4">
          {/* who did what first: the role, then my years there ("Present" while I still am) */}
          <Fact label="Role" lines={[t(project.role, locale), ...(tenure ? [tenure] : [])]} />
          <Fact label="Scope" lines={lines(project.scope)} />
          <Fact label="Industry" lines={lines(project.industry)} />
          <Fact label="Type" lines={lines(project.kind)} />
        </dl>
      </header>

      {/* ---------------- HERO ---------------- */}
      <div className="mt-10 md:mt-14">
        <MediaBlock
          media={{ ...(project.hero ?? project.cover), ratio: (project.hero ?? project.cover).ratio ?? "16/9" }}
          priority
          sizes="100vw"
          className="rounded-[12px]"
        />
      </div>

      {/* ---------------- OVERVIEW ---------------- */}
      <section className="grid grid-cols-1 gap-4 py-14 md:grid-cols-[1fr_2fr] md:gap-8 md:py-20">
        <h2 className={LABEL}>{tp("overview")}</h2>
        <div className="ui-haze-box max-w-[640px]">
          <p className="text-[28px] font-medium leading-[1.15] tracking-[-0.03em] text-[#1f1f1f] md:text-[36px]">
            {t(project.overview.headline, locale)}
          </p>
          <Paragraphs className="mt-6" paras={project.overview.body.map((b) => t(b, locale))} />
        </div>
      </section>
      <div className="pb-14 md:pb-20">
        <MediaGrid media={project.overviewMedia ?? [VISUAL_TO_COME]} />
      </div>

      {/* ---------------- STORY ---------------- */}
      {/* the key results run just above the closing "Takeaways" */}
      {story.length > 0 && (
        <StorySections sections={project.stats && takeaways ? story.slice(0, -1) : story} />
      )}

      {/* ---------------- KEY RESULTS & TAKEAWAYS ---------------- */}
      {/* one section: the figures running past, centred (as "My 2026 at work"
          on About), and right under them the takeaways in a grey box */}
      {project.stats && (
        <section className="py-16 md:py-24">
          <StatTicker
            title="Key results"
            stats={project.stats.map((s) => ({ label: t(s.label, locale), value: s.value }))}
          />
          {takeaways && (
            <div className="mt-10 md:mt-12">
              <TakeawaysBox section={takeaways} />
            </div>
          )}
        </section>
      )}

      {/* ---------------- GALLERY ---------------- */}
      {project.gallery.length > 0 && (
        <div className="py-16">
          <MediaGrid media={project.gallery} />
        </div>
      )}

      {/* ---------------- PREVIOUS / NEXT ---------------- */}
      {/* only "Next project" when the two don't fit on one line */}
      <PrevNextNav
        previous={
          <>
            <div className={LABEL}>{tp("previous")}</div>
            <ProjectNavCard href={`/work/${previous.slug}`} title={t(previous.title, locale)} cover={previous.cover} />
          </>
        }
        next={
          <>
            <div className={LABEL}>{tp("next")}</div>
            <ProjectNavCard href={`/work/${next.slug}`} title={t(next.title, locale)} cover={next.cover} />
          </>
        }
      />
    </article>
  );
}
