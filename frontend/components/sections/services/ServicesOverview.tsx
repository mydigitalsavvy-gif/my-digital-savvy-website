import Image from "next/image";
import Link from "next/link";
import { getHomeContent } from "@/lib/content/home";
import { SERVICE_VISUALS } from "@/content/service-visuals";
import { SERVICE_COMPARISONS, SERVICE_GROUPS } from "@/content/services";
import {
  SERVICE_OVERVIEW,
  SERVICE_OVERVIEW_CLOSING,
  SERVICE_OVERVIEW_HERO,
  SERVICE_OVERVIEW_PATH,
} from "@/content/services-overview";
import { absoluteUrl } from "@/lib/site";
import { buildBreadcrumbSchema } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/content/PageParts";
import { AuditCTA } from "@/components/sections/AuditCTA";
import { ServiceIcon } from "@/components/sections/services/ServiceIcon";
import { accentStyle } from "@/components/ui/accent";
import type { Service } from "@/types/home";

// One trail for both URLs that show the overview, ending at its canonical
// address, so the duplicate never describes itself as a separate page.
const crumbs = [
  { name: "Home", path: "/" },
  { name: "Services", path: SERVICE_OVERVIEW_PATH },
];

/**
 * One service: its display name, then the CMS overview copy (headline,
 * description, closing line) from content/services-overview.ts. The whole
 * card links to the service's own page.
 */
function ServiceCard({ s }: { s: Service }) {
  const copy = SERVICE_OVERVIEW[s.slug];
  const visual = SERVICE_VISUALS[s.slug];
  return (
    <li className="hub-card" style={accentStyle(s.color)}>
      {visual ? (
        <div className="hub-card-media svc-art">
          <Image
            src={visual.image.src}
            alt={visual.image.alt}
            width={visual.image.width}
            height={visual.image.height}
            sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw"
          />
        </div>
      ) : null}
      <div className="hub-card-top">
        <ServiceIcon icon={s.icon} />
      </div>
      <h3 className="hub-card-name">{s.name}</h3>
      {copy ? (
        <>
          <p className="hub-card-headline">{copy.headline}</p>
          <p className="hub-card-desc">{copy.description}</p>
          <p className="hub-card-closing">{copy.closing}</p>
        </>
      ) : (
        <p className="hub-card-desc">{s.sub}</p>
      )}
      {s.pageHref ? (
        <Link href={s.pageHref} className="hub-card-cta">
          View service<span className="sr-only">: {s.name}</span>{" "}
          <span aria-hidden="true">→</span>
        </Link>
      ) : (
        // No published page yet: an honest enquiry route, never a dead link.
        <Link href="/contact/" className="hub-card-cta">
          Ask us about it<span className="sr-only">: {s.name}</span>{" "}
          <span aria-hidden="true">→</span>
        </Link>
      )}
    </li>
  );
}

/**
 * The services overview: the directory of all nine services, each card
 * opening that service's own page. The single implementation behind both
 * URLs that show it: the canonical /best-digital-marketing-services-in-nagpur/
 * (rendered for that WordPress entry by lib/content/entries.tsx) and the
 * header's /services/ (app/services/page.tsx). Each route supplies its own
 * metadata; the visible content and structured data here are identical.
 */
export async function ServicesOverview() {
  const home = await getHomeContent();
  const bySlug = new Map(home.services.items.map((s) => [s.slug, s]));
  const name = (slug: string) => bySlug.get(slug)?.name ?? slug;
  const href = (slug: string) => bySlug.get(slug)?.pageHref ?? "/services/";

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema(
          crumbs.map((c) => ({ name: c.name, url: absoluteUrl(c.path) }))
        )}
      />
      <main className="hub">
        <section className="cx-hero wrap hub-hero">
          <Breadcrumbs items={crumbs} />
          <div className="eyebrow">
            <span className="pip" aria-hidden="true"></span>
            <span className="label">{SERVICE_OVERVIEW_HERO.eyebrow}</span>
          </div>
          <h1 className="display">{SERVICE_OVERVIEW_HERO.heading}</h1>
          {SERVICE_OVERVIEW_HERO.intro.map((paragraph) => (
            <p className="hero-sub" key={paragraph.slice(0, 32)}>
              {paragraph}
            </p>
          ))}
          <div className="btns">
            <Link href="/contact/#contact" className="btn solid">
              Book a free audit
            </Link>
            <Link href="/contact/" className="btn ghost">
              Contact us
            </Link>
          </div>
        </section>

        {SERVICE_GROUPS.map((g, gi) => {
          const items = g.slugs
            .map((slug) => bySlug.get(slug))
            .filter((s): s is Service => Boolean(s));
          if (!items.length) return null;
          return (
            <section
              className="wrap hub-group"
              key={g.title}
              aria-labelledby={`hub-group-${gi}`}
            >
              <div className="hub-group-head">
                <span className="hub-group-n" aria-hidden="true">
                  {String(gi + 1).padStart(2, "0")}
                </span>
                <div>
                  <h2 id={`hub-group-${gi}`}>{g.title}</h2>
                  <p>{g.body}</p>
                </div>
              </div>
              <ul className="hub-grid">
                {items.map((s) => (
                  <ServiceCard s={s} key={s.slug} />
                ))}
              </ul>
            </section>
          );
        })}

        <section className="wrap cx-section" aria-labelledby="hub-compare">
          <div className="head">
            <h2 id="hub-compare">Not sure which one you need?</h2>
            <span className="label">The usual mix-ups</span>
          </div>
          <ul className="hub-compare">
            {SERVICE_COMPARISONS.map((c) => (
              <li key={`${c.a}-${c.b}`}>
                <p className="hub-compare-pair">
                  <Link href={href(c.a)}>{name(c.a)}</Link>
                  <span aria-hidden="true">vs</span>
                  <span className="sr-only">versus</span>
                  <Link href={href(c.b)}>{name(c.b)}</Link>
                </p>
                <p>{c.summary}</p>
              </li>
            ))}
          </ul>
        </section>

        <AuditCTA
          audit={{
            ...home.audit,
            cta: { ...home.audit.cta, href: "/contact/#contact" },
          }}
          lead={SERVICE_OVERVIEW_CLOSING}
        />
      </main>
    </>
  );
}
