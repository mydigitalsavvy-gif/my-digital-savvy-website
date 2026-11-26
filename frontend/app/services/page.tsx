import type { Metadata } from "next";
import { SERVICE_OVERVIEW_PATH } from "@/content/services-overview";
import { absoluteUrl } from "@/lib/site";
import { ServicesOverview } from "@/components/sections/services/ServicesOverview";

export const revalidate = 86400;

const DESCRIPTION =
  "Local SEO, social media management and marketing, SEO, Google Ads, graphic design, websites, video editing and YouTube management from My Digital Savvy, Nagpur.";

/**
 * /services/ is the header's Services destination. It shows the same
 * services overview as the established page at SERVICE_OVERVIEW_PATH and
 * names that page as its canonical (and og:url), so search engines index
 * one URL. It is deliberately not redirected or noindexed, and it is left
 * out of the XML sitemap (app/sitemap.ts).
 */
export const metadata: Metadata = {
  title: "Digital Marketing Services",
  description: DESCRIPTION,
  alternates: { canonical: SERVICE_OVERVIEW_PATH },
  openGraph: {
    title: "Digital Marketing Services for Your Business - My Digital Savvy",
    description: DESCRIPTION,
    url: absoluteUrl(SERVICE_OVERVIEW_PATH),
  },
};

export default function ServicesHub() {
  return <ServicesOverview />;
}
