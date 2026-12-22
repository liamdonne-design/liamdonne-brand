import type { Metadata } from "next";
import { pageOg } from "@/lib/og";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import {
  designItems,
  feedItems,
  illustrationItems,
} from "@/content/playground-feed";
import PlaygroundFeed from "@/components/PlaygroundFeed";

export const metadata: Metadata = {
  title: "Playground",
  alternates: { canonical: "/playground" },
  ...pageOg("Playground", "/playground"),
};

/** Playground: experiments and illustrations together, in one feed (after Figma Community). */
export default async function Playground({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div>
      <PlaygroundFeed
        all={feedItems}
        design={designItems}
        illustration={illustrationItems}
      />
    </div>
  );
}
