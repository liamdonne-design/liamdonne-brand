import type { Metadata } from "next";
import { pageOg } from "@/lib/og";
import { setRequestLocale } from "next-intl/server";
import { experience, logoWall } from "@/content/about";
import { t } from "@/content/projects";
import type { Locale } from "@/i18n/routing";
import LitText, { type LitRun } from "@/components/LitText";
import LogoWall from "@/components/LogoWall";
import LiveStats from "@/components/LiveStats";
import OffScreenScroller from "@/components/OffScreenScroller";
import AiTools, { type AiTool } from "@/components/AiTools";
import ScrollRevealText from "@/components/ScrollRevealText";
import CursorTooltip from "@/components/CursorTooltip";
import { BordeauxClock, BordeauxSky } from "@/components/LocalTime";

export const metadata: Metadata = {
  title: "About",
  alternates: { canonical: "/about" },
  ...pageOg("About", "/about"),
};

// grey and ink for the LitText blocks (letters fade to grey near the cursor)
const GREY: [number, number, number] = [153, 153, 153];
const INK: [number, number, number] = [31, 31, 31];
// one paragraph per sentence: the spacing between paragraphs separates them
const INTRO: LitRun[][] = [
  [
    {
      text: "I’m a Franco-British brand designer working at the intersection of strategy, visual design, and storytelling, with a strong focus on health and tech products.",
    },
  ],
  [
    {
      text: "My work blends strong conceptual thinking with hands-on execution, from defining brand systems to shipping campaigns, motion assets, and digital content at scale.",
    },
  ],
];

// the Education card, hidden for now (set to true to show it again)

// AI tools built with Claude: a click opens the recording (the artifacts stay inside Synapse)
const AI_TOOLS: AiTool[] = [
  {
    title: "Shader",
    tag: "Claude Artifact",
    text: "To replace a paid tool and set my own rules, I designed and built Shader, an in-house tool that turns the Synapse visual identity into living, interactive backgrounds. Anyone on the team can explore endless on-brand variations, then export them straight to our website.",
    video: "/playground/shader.mp4",
    // the controls on the left are what matters: crop from the right
    position: "left",
    width: 1120,
    height: 642,
  },
  {
    title: "Compressor",
    tag: "Claude Artifact",
    text: "Compressor flips the usual logic of file optimization. Instead of asking how small a file can get, you choose where it’s going: blog, newsletter, email, LinkedIn. The tool applies that destination’s guidelines and compresses just enough to meet them, with no visible loss of quality.",
    video: "/playground/compressor.mp4",
    width: 1120,
    height: 848,
  },
];

// Education, as on the CV
const EDUCATION = [
  {
    degree: "Master’s degree (M2)",
    field: "Digital Communication & Strategy, UX Management",
    years: "2019—2020",
  },
  {
    degree: "Master’s degree (M1)",
    field: "Visual Communication, Art Direction",
    years: "2018—2019",
  },
  {
    degree: "BTS (Higher National Diploma)",
    field: "Graphic Design",
    years: "2015—2018",
  },
];

// My job as a designer, set as a quote (Liam's own words)
const JOB_QUOTE =
  "Anyone can make an image in seconds now. The designer’s job is deciding what’s worth making, and building the tools that keep a whole team on brand.";

// Off-screen gallery: surf, Truffe, a sketchbook painting, shaping a board.
const OFF_SCREEN = [
  {
    src: "/info/surf-poster.jpg",
    alt: "Macaronis — A Surfer’s Dream",
    video: "/info/surf.mp4", // 0:27–0:42 of the film, muted
    youtube: "tWyjdlYnAKE",
  },
  {
    src: "/info/truffe.jpg",
    alt: "Truffe, in a sketchbook and in real life",
    video: "/info/truffe.mp4", // the clip cut at 0:13 (last 3 s off, Liam), muted
    pair: "/info/truffe.jpg",
  },
  {
    src: "/info/sketchbook-1.jpg",
    alt: "Sketchbook: a painted portrait of Riles",
  },
  {
    src: "/info/board-poster.jpg",
    alt: "Liam’s Board",
    video: "/info/board.mp4", // 0:51–1:08 of the film, muted
    youtube: "8LqLCdeKbew",
  },
];

/** Info (Figma "Info"): portrait + intro, numbers, experience, my job + tools, off-screen. */
export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="mx-auto flex w-full max-w-[775px] flex-col items-center px-5 pb-8 pt-16 text-[#1f1f1f]">
      {/* animated GIF: plain img keeps the animation */}
      <div className="ui-haze-box">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/home/info.gif"
          alt="Liam Donne"
          width={131}
          height={131}
          className="size-[110px] mix-blend-multiply sm:size-[131px]"
        />
      </div>

      {/* the intro inks in word by word as it scrolls up (Framer "Text Reveal on Scroll") */}
      {/* the sky icon's tooltip trails the cursor, as "See project" on Work */}
      <CursorTooltip>
        <ScrollRevealText
          paragraphs={[
            ...INTRO.map((p) => p.map((r) => r.text).join("")),
            // where Liam is, with a live sun or moon and Bordeaux's time in a tag
            [
              "Currently based in ",
              {
                node: (
                  <BordeauxSky className="mr-[0.2em] size-[calc(0.8em+5px)] align-[-0.12em]" />
                ),
                text: "",
                tint: true,
              },
              "Bordeaux, France ",
              {
                node: (
                  <BordeauxClock className="ml-[0.2em] text-[0.7em] align-[0.15em]" />
                ),
                text: "",
              },
            ],
          ]}
          muted="#cfcfcf"
          ink="#1f1f1f"
          className="ui-haze-box mt-8 text-center text-[26px] font-medium leading-[1.2] tracking-[-0.03em] md:text-[30px]"
          paragraphClassName="[&+&]:mt-[1.3em]"
        />
      </CursorTooltip>

      {/* live figures, ticking every second (after ramp.com's "Agents at work today") */}
      <div className="ui-haze-box mt-24 w-full">
        <LiveStats />
      </div>

      {/* Experience: the headline and span on the left, one row per role on the
          right (company, role, years), as in the reference Liam sent */}
      <section className="mt-24 w-[min(1100px,calc(100vw-40px))]">
        <h2 className="ui-haze w-fit font-mono text-[12px] uppercase leading-[1.3] tracking-[0.08em] text-[#999]">
          Experience
        </h2>
        <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,660px)] md:gap-12">
          <p className="ui-haze-box h-fit w-fit text-[26px] font-medium leading-[1.15] tracking-[-0.03em] md:text-[30px]">
            <span className="font-mono tracking-[-0.06em]">6+</span> years of
            experience
            <span className="mt-1 block font-mono text-[22px] tracking-[-0.04em] text-[#999] md:text-[26px]">
              2020—2026
            </span>
          </p>
          <ul className="ui-haze-box border-t border-black/10!">
            {experience.map((e) => (
              <li
                key={e.company}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-0.5 border-b border-black/10! py-4 sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,1.3fr)_120px] sm:gap-x-6"
              >
                {/* logo in a rounded square, as before */}
                <span
                  className="row-span-2 flex size-[44px] shrink-0 items-center justify-center overflow-hidden rounded-[6px] bg-[#f2f2f2] sm:row-span-1"
                  style={e.logo ? { background: e.logo.bg } : undefined}
                >
                  {e.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={e.logo.src}
                      alt=""
                      className={
                        e.logo.cover
                          ? "size-full object-cover"
                          : "object-contain"
                      }
                      style={
                        e.logo.cover
                          ? undefined
                          : {
                              width: e.logo.size ?? "60%",
                              height: e.logo.size ?? "60%",
                              filter: e.logo.whiten
                                ? "brightness(0) invert(1)"
                                : undefined,
                            }
                      }
                    />
                  ) : (
                    <span className="font-mono text-[11px] text-[#999]">
                      {e.company.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </span>
                <span className="self-end text-[16px] font-semibold leading-[1.25] tracking-[-0.02em] sm:self-auto">
                  {e.company}
                </span>
                <span className="col-start-2 row-start-2 self-start text-[15px] leading-[1.25] text-[#6b6b68] sm:col-start-auto sm:row-start-auto sm:self-auto sm:text-[16px] sm:text-[#1f1f1f]">
                  {t(e.role, locale)}
                </span>
                {/* years only; "Present" in its grey chip while I'm still there */}
                <span className="col-start-3 row-span-2 row-start-1 text-right font-mono text-[13px] text-[#1f1f1f] sm:col-start-auto sm:row-span-1 sm:row-start-auto">
                  20{e.start.slice(3)}—
                  {e.end ? (
                    `20${t(e.end, locale).slice(3)}`
                  ) : (
                    <span className="inline-block rounded-[6px] bg-[var(--ui-chip)] px-[5px] py-[1px] text-[var(--ui-fg)]">
                      Present
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Education: laid out exactly like the experience above */}
      <section className="mt-24 w-[min(1100px,calc(100vw-40px))]">
        <h2 className="ui-haze w-fit font-mono text-[12px] uppercase leading-[1.3] tracking-[0.08em] text-[#999]">
          Education
        </h2>
        <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,660px)] md:gap-12">
          <p className="ui-haze-box h-fit w-fit text-[26px] font-medium leading-[1.15] tracking-[-0.03em] md:text-[30px]">
            Master’s in communication
            <br />
            &amp; art direction
            <span className="mt-1 block font-mono text-[22px] tracking-[-0.04em] text-[#999] md:text-[26px]">
              2015—2020
            </span>
          </p>
          <ul className="ui-haze-box border-t border-black/10!">
            {EDUCATION.map((d) => (
              <li
                key={d.degree}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-0.5 border-b border-black/10! py-4 sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,1.3fr)_120px] sm:gap-x-6"
              >
                <span className="row-span-2 flex size-[44px] shrink-0 items-center justify-center overflow-hidden rounded-[6px] bg-[#EB662C] sm:row-span-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/clients/supdepub.png"
                    alt=""
                    className="size-full object-cover"
                  />
                </span>
                <span className="self-end text-[16px] font-semibold leading-[1.25] tracking-[-0.02em] sm:self-auto">
                  {d.degree}
                </span>
                <span className="col-start-2 row-start-2 self-start text-[15px] leading-[1.25] text-[#6b6b68] sm:col-start-auto sm:row-start-auto sm:self-auto sm:text-[16px] sm:text-[#1f1f1f]">
                  {d.field}
                </span>
                <span className="col-start-3 row-span-2 row-start-1 text-right font-mono text-[13px] text-[#1f1f1f] sm:col-start-auto sm:row-span-1 sm:row-start-auto">
                  {d.years}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* My job as a designer: one centred quote */}
      <section className="mt-32 flex w-[min(860px,calc(100vw-40px))] flex-col items-center text-center md:mt-44">
        <h2 className="ui-haze w-fit font-mono text-[12px] uppercase leading-[1.3] tracking-[0.08em] text-[#999]">
          My job as a designer
        </h2>
        <blockquote className="mt-8">
          {/* the same effect as the intro: words fade in (here once on screen),
              letters lighten near the cursor */}
          <LitText
            paragraphs={[[{ text: `“${JOB_QUOTE}”` }]]}
            base={INK}
            lit={GREY}
            appear="view"
            className="ui-haze-box text-[26px] font-medium leading-[1.2] tracking-[-0.03em] md:text-[30px]"
          />
        </blockquote>
      </section>

      {/* AI tools I built with Claude: an index, the picked one's recording beside it */}
      <section className="mt-32 w-[min(1100px,calc(100vw-40px))] md:mt-44">
        <h2 className="ui-haze w-fit font-mono text-[12px] uppercase leading-[1.3] tracking-[0.08em] text-[#999]">
          AI Tools
        </h2>
        {/* Liam's own intro to the tools */}
        <p className="ui-haze-box mt-6 max-w-[560px] text-[17px] leading-[1.5] text-[#1f1f1f]">
          When a tool costs too much or doesn’t fit the way we work, I build our
          own. Here are some of them I made for the Synapse team.
        </p>
        <div className="mt-10">
          <AiTools tools={AI_TOOLS} />
        </div>
      </section>

      {/* the companies I worked at and the clients I worked for: one logo at a
        time fades to another (Framer "Logo Wall"). Shown under the AI tools. */}
      <section className="mt-32 w-[min(440px,calc(100vw-40px))] md:mt-44">
        <h2 className="ui-haze mx-auto w-fit font-mono text-[12px] uppercase leading-[1.3] tracking-[0.08em] text-[#999]">
          Clients I’ve worked with
        </h2>
        <div className="ui-haze-box mt-6">
          <LogoWall logos={logoWall} columns={4} rows={1} />
        </div>
      </section>

      {/* the title stays pinned above the pictures while they scroll;
          placeholders until the real GIFs / photos land */}
      <div className="mt-32 flex w-full justify-center md:mt-44">
        <OffScreenScroller
          items={OFF_SCREEN}
          title={
            <p className="ui-haze-box mx-auto w-fit text-center text-[19px] font-medium leading-[1.3] tracking-[-0.03em] text-[#999] sm:text-[24px]">
              Off-screen,{" "}
              <span className="text-[#1f1f1f]">
                I ride surfboards and draw in sketchbooks
              </span>
              .
            </p>
          }
        />
      </div>
    </div>
  );
}
