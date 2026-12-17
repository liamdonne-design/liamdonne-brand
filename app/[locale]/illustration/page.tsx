import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

/** The illustrations now live in the Playground grid. */
export default async function Illustration({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  redirect({ href: "/playground", locale });
}
