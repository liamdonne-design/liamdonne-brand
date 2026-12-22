import type { Metadata } from "next";

/** the shared link card (LinkedIn, Slack, iMessage…) for the home, Work, Playground and About pages */
export const DEFAULT_OG_IMAGE = {
  url: "/og/default.jpg",
  width: 1200,
  height: 630,
  alt: "Liam Donne — Brand Designer",
};

/** link-card metadata for a top-level page: its own title and address, Liam's card as the picture */
export function pageOg(title: string, path: string): Pick<Metadata, "openGraph" | "twitter"> {
  const full = `${title} — Liam Donne`;
  return {
    openGraph: { type: "website", siteName: "Liam Donne", title: full, url: path, images: [DEFAULT_OG_IMAGE] },
    twitter: { card: "summary_large_image", title: full, images: [DEFAULT_OG_IMAGE.url] },
  };
}
