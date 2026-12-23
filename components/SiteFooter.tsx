"use client";

import { contactEmail, mediumProfile, socials } from "@/content/about";
import HomeLinks from "./HomeLinks";
import LDMonogram from "./LDMonogram";
import { Link } from "@/i18n/navigation";

const linkedin = socials.find((s) => s.label === "LinkedIn")?.href ?? "";
const LINKS = [
  { label: "Email", href: `mailto:${contactEmail}` },
  { label: "Linkedin", href: linkedin },
  { label: "Medium", href: mediumProfile },
  // the PDF CV (public/cv), to be updated by Liam later
  { label: "Resume", href: "/cv/liam-donne-cv.pdf" },
];

/**
 * The L.D monogram over Email · Linkedin · Medium · Resume · ©2026,
 * bottom-centre: a real footer at the end of scrolling pages (Work,
 * Info, case studies). On the
 * Playground, which doesn't scroll, only the links, pinned bottom-centre.
 */
export default function SiteFooter() {
  // every page scrolls now, the Playground feed included
  const pinned = false;
  return (
    <footer
      className={
        pinned
          ? "fixed bottom-8 left-1/2 z-30 -translate-x-1/2"
          : "relative z-30 flex flex-col items-center gap-6 px-4 pb-8 pt-28 md:pt-40"
      }
    >
      {/* the L.D hover monogram, on every scrolling page */}
      {!pinned && (
        <div className="ui-haze flex flex-col items-center text-[var(--ui-fg)]">
          <LDMonogram className="w-[264px]" />
        </div>
      )}
      <HomeLinks links={LINKS} />
      {/* a quiet link to the fact sheet written for AI assistants, then ©2026 */}
      {!pinned && (
        <div className="ui-haze -mt-5 flex items-center">
          <Link
            href="/ai-reference"
            className="px-2 py-1 font-mono text-[10px] leading-[1.3] text-[#999] underline decoration-transparent underline-offset-[3px] transition-[text-decoration-color] duration-200 ease-out hover:decoration-current"
          >
            AI reference
          </Link>
          <span className="px-2 py-1 font-mono text-[10px] font-medium leading-[1.3] text-[#999]">
            ©2026
          </span>
        </div>
      )}
    </footer>
  );
}
