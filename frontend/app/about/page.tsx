import type { Metadata } from "next";
import Link from "next/link";
import { getHomeContent } from "@/lib/content/home";
import { getServiceDetail } from "@/lib/content/service-landing";
import { SERVICE_GROUPS } from "@/content/services";
import { absoluteUrl } from "@/lib/site";
import { ORGANIZATION_FACTS, buildBreadcrumbSchema } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/content/PageParts";
import { About } from "@/components/sections/About";
import { Think } from "@/components/sections/Think";
import { Industries } from "@/components/sections/Industries";
import { Process } from "@/components/sections/Process";
import { AuditCTA } from "@/components/sections/AuditCTA";
import { Lines } from "@/components/ui/rich-text";
import { accentStyle } from "@/components/ui/accent";

const DESCRIPTION =
  "My Digital Savvy is a digital marketing agency in Nagpur: one small, senior team running SEO, Google Ads, social media, creative and websites for businesses across Maharashtra and beyond.";

export const metadata: Metadata = {
  title: "About Us",
  description: DESCRIPTION,
  alternates: { canonical: "/about/" },
  openGraph: {
    title: "About My Digital Savvy",
    description: DESCRIPTION,
    url: absoluteUrl("/about/"),
  },
};

const crumbs = [
  { name: "Home", path: "/" },
  { name: "About Us", path: "/about/" },
];

/**
 * About page. Every fact comes from content already published on the
 * site (content/home.ts, lib/seo/schema.ts ORGANIZATION_FACTS); the
 * homepage's own About, Think, Industries and Process sections are reused
 * so the two pages can't contradict each other.
 */
export default async function AboutPage() {
  const c = await getHomeContent();
  const bySlug = new Map(c.services.items.map((s) => [s.slug, s]));
  const since = ORGANIZATION_FACTS.foundingDate;

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema(
          crumbs.map((cr) => ({ name: cr.name, url: absoluteUrl(cr.path) }))
        )}
      />
      <main className="co">
        <section className="cx-hero wrap co-hero">
          <Breadcrumbs items={crumbs} />
          <div className="eyebrow">
            <span className="pip" aria-hidden="true"></span>
            <span className="label">About Us</span>
          </div>
          <h1 className="display">About My Digital Savvy</h1>
          <p className="hero-sub">
            A digital marketing agency in Nagpur, working since {since}. One
            team that plans, builds and runs the whole path from the first
            search to the enquiry, for businesses across Maharashtra and beyond.
          </p>
          <div className="btns">
            <Link href="/contact/#contact" className="btn solid">
              Book a free audit
            </Link>
            <Link href="/services/" className="btn ghost">
              See our services
            </Link>
          </div>
        </section>

        <About about={{ ...c.about, links: [] }} />

        <section
          className="wrap"
          id="capabilities"
          aria-labelledby="cap-heading"
        >
          <div className="head reveal">
            <h2 id="cap-heading">What we do</h2>
            <span className="label">Nine services</span>
          </div>
          <div className="co-cap reveal-group">
            {SERVICE_GROUPS.map((g) => (
              <div className="co-cap-group" key={g.title}>
                <h3>{g.title}</h3>
                <p>{g.body}</p>
                <ul>
                  {g.slugs.map((slug) => {
                    const s = bySlug.get(slug);
                    if (!s) return null;
                    return (
                      <li key={slug} style={accentStyle(s.color)}>
                        <Link href={s.pageHref ?? "/services/"}>
                          <span className="co-cap-num">{s.number}</span>
                          {s.name}
                          <span className="co-cap-cat">
                            {getServiceDetail(slug)?.category}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <Think think={c.think} />
        <Process process={c.process} />
        <Industries industries={c.industries} />

        <section className="wrap" id="where" aria-labelledby="where-heading">
          <div className="head reveal">
            <h2 id="where-heading">Where we work</h2>
            <span className="label">Nagpur, and beyond</span>
          </div>
          <div className="co-where reveal-group">
            <div className="co-where-copy">
              <p>
                Our team works from two offices in Nagpur, and with clients
                across Maharashtra, Madhya Pradesh and Telangana:{" "}
                {ORGANIZATION_FACTS.areaServed.join(", ")}.
              </p>
              <p>
                Visit us, or reach us on WhatsApp at{" "}
                <a
                  href={`https://wa.me/${c.contact.whatsappNumber}`}
                  target="_blank"
                  rel="noopener"
                >
                  {c.contact.whatsappDisplay}
                </a>
                .
              </p>
            </div>
            {c.contact.offices.map((o) => (
              <div className="co-office" key={o.label}>
                <span className="label">{o.label}</span>
                <p>
                  <Lines lines={o.lines} />
                </p>
                <a
                  href={c.contact.googleBusinessUrl}
                  target="_blank"
                  rel="noopener"
                  className="co-map-link"
                >
                  View on Google Maps
                  <span className="sr-only">
                    : {o.label} (opens in a new tab)
                  </span>{" "}
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            ))}
          </div>
        </section>

        <AuditCTA
          audit={{
            ...c.audit,
            cta: { ...c.audit.cta, href: "/contact/#contact" },
          }}
        />
      </main>
    </>
  );
}
