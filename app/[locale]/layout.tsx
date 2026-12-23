import type { Metadata } from "next";
import { DEFAULT_OG_IMAGE } from "@/lib/og";
import { mediumProfile, socials } from "@/content/about";
import { Geist, Geist_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { routing, type Locale } from "@/i18n/routing";
import Nav from "@/components/Nav";
import SiteFooter from "@/components/SiteFooter";
import ChromeGate from "@/components/ChromeGate";
import DotField from "@/components/DotField";
import Preloader from "@/components/Preloader";
import { FluidRoot } from "@/components/fluid-root";
import "../globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const SITE_URL = "https://www.liamdonne.com";

// schema.org Person, the same facts as /ai-reference
const PERSON = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Liam Donne",
  url: SITE_URL,
  image: `${SITE_URL}/og/default.jpg`,
  jobTitle: "Brand Designer",
  description:
    "Franco-British brand designer based in Bordeaux: identity and motion systems, and campaigns, for tech products.",
  worksFor: { "@type": "Organization", name: "Synapse Medicine", url: "https://www.synapse-medicine.com" },
  address: { "@type": "PostalAddress", addressLocality: "Bordeaux", addressCountry: "FR" },
  nationality: ["French", "British"],
  knowsLanguage: ["fr", "en"],
  knowsAbout: ["Brand identity", "Visual identity", "Motion design", "Brand campaigns", "Illustration"],
  sameAs: [...socials.map((s) => s.href), mediumProfile],
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta" });
  // shared links (LinkedIn, Slack, mail…) get a title, a line and a picture;
  // pages set their own title ("Work — Liam Donne"), projects their own image
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t("title"), template: "%s — Liam Donne" },
    description: t("description"),
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      siteName: "Liam Donne",
      title: t("title"),
      description: t("description"),
      url: "/",
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title: t("title"), description: t("description"), images: [DEFAULT_OG_IMAGE.url] },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const messages = await getMessages();

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full`}
      // the preloader script may add a class before React hydrates
      suppressHydrationWarning
    >
      <head>
        {/* home: hide the page until the preloader is done (components/Preloader),
            set before the first paint so nothing flashes */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(/^\\/(en\\/?)?$/.test(location.pathname)&&!sessionStorage.getItem("ld-intro-seen"))document.documentElement.classList.add("intro-on")}catch(e){}`,



          }}
        />
        <style>{`[data-site]{transition:opacity .5s ease}html.intro-on [data-site]{opacity:0;transition:none}`}</style>
        {/* who Liam is, for search engines and AI assistants (schema.org Person) */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON) }} />
      </head>
      <body className="flex min-h-full flex-col">
        <NextIntlClientProvider messages={messages}>
          {/* Fluid Functionalism settings (shape, size, icons, reduced motion).
              Light only: no theme provider — the site keeps its own palette. */}
          <FluidRoot>
            <DotField />
            <Preloader />
            {/* the haze halos (::before, wider than their text) and the
                Playground board reach past the screen edge: clip them so the
                page never scrolls sideways. `clip`, not `hidden`, so sticky
                sections keep working (and fixed elements are not clipped). */}
            <div data-site className="flex flex-1 flex-col overflow-x-clip">
              <ChromeGate nav={<Nav />} footer={<SiteFooter />}>
                <main className="flex-1">{children}</main>
              </ChromeGate>
            </div>
          </FluidRoot>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
