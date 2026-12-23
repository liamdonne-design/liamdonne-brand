import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { contactEmail, mediumProfile, socials } from "@/content/about";
import HomeCards, { CompanyTag } from "@/components/HomeCards";
import HomeLinks from "@/components/HomeLinks";
import SiteMark from "@/components/SiteMark";

const linkedin = socials.find((s) => s.label === "LinkedIn")?.href ?? "";

/**
 * Landing page (Figma "Home", 1440×882): signature + place/year on top, a
 * three-line intro, the Work / Playground / Info cards, links at the bottom.
 * The interactive dot field behind comes from the layout.
 */
export default async function Home({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    // relative z-10: above the Work preview cards, which sit on the page behind it
    <div data-home className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center px-4 pb-8 pt-8 text-[var(--ui-fg)]">
      <header>
        <SiteMark />
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-[33px] py-12">
        <h1 className="ui-haze-box text-[var(--ui-fg)] text-center text-[26px] leading-[1.2] tracking-[-0.03em] md:text-[30px] lg:text-[22px] lg:leading-[1.3] lg:tracking-[-0.02em]">
          <span className="font-semibold">Brand designer</span>
          <span className="font-medium text-[#999]">, surfer and sketchbook scribbler</span>
          <br className="max-lg:hidden" />{" "}
          <span className="font-medium text-[#999]">with a taste for building identity systems,</span>
          <br className="max-lg:hidden" />{" "}
          <span className="font-medium text-[#999]">motion and campaigns for tech products.</span>
          <br />
          <span className="font-medium text-[#999]">Currently at</span> <CompanyTag />
          <span className="font-medium text-[#999]">.</span>
        </h1>

        <HomeCards />
      </div>

      <footer>
        <HomeLinks
          links={[
            { label: "Email", href: `mailto:${contactEmail}` },
            { label: "Linkedin", href: linkedin },
            { label: "Medium", href: mediumProfile },
            { label: "Resume", href: "/cv/liam-donne-cv.pdf" },
          ]}
        />
      </footer>
    </div>
  );
}
