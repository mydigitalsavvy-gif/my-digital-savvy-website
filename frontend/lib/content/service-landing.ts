import "server-only";
import { cache } from "react";
import type {
  ContentBlock,
  Faq,
  ImageAsset,
  PathEntry,
  ServicePageModel,
} from "@/types/content";
import type { AccentSlot, Service } from "@/types/home";
import type {
  ContentSource,
  ProcessStep,
  ServiceDetail,
  ServicePoint,
} from "@/types/services";
import { SERVICE_DETAILS } from "@/content/services";
import { homeContent } from "@/content/home";
import { entriesOfKind } from "@/lib/wordpress";
import { DEFAULT_SERVICE_CTA } from "@/lib/wordpress/services";
import { blocksToText, inlinesToText } from "./text";

/**
 * Service URLs and the service landing page model.
 *
 *  getServicePaths()   catalogue slug → the canonical URL of its PUBLISHED
 *                      WordPress page (legacy Elementor page or the
 *                      structured `service` type). A service with no
 *                      published page has no entry, so nothing links to a
 *                      page that doesn't exist.
 *  buildServiceLanding WordPress first, repository copy second, field by
 *                      field, with the source of every section recorded.
 */

/** Fallback destination for a service whose page isn't published: the hub, never a dead link. */
export const SERVICES_HUB = "/services/";

export const getServicePaths = cache(
  async (): Promise<Record<string, string>> => {
    // The verified routes in the catalogue (content/home.ts) first, so
    // every service link reaches its own page even when WordPress can't
    // be read. A path WordPress reports replaces them below.
    const known: Record<string, string> = Object.fromEntries(
      homeContent.services.items.flatMap((i) =>
        i.pageHref ? [[i.slug, i.pageHref]] : []
      )
    );
    let entries: PathEntry[] = [];
    try {
      entries = await entriesOfKind("service");
    } catch {
      return known;
    }
    // A structured service that claims a catalogue slug wins over a legacy
    // page with the same slug (that is how a page is migrated in place).
    const ranked = [...entries].sort(
      (a, b) => Number(a.wpType === "page") - Number(b.wpType === "page")
    );
    const map: Record<string, string> = {};
    for (const e of ranked) {
      if (e.catalogueSlug && !map[e.catalogueSlug])
        map[e.catalogueSlug] = e.path;
    }
    return { ...known, ...map };
  }
);

/** Where a catalogue service links to: its own page, or the hub when it has none yet. */
export function serviceHref(
  paths: Record<string, string>,
  slug: string
): string {
  return paths[slug] ?? SERVICES_HUB;
}

export interface RelatedService {
  slug: string;
  name: string;
  number: string;
  color: AccentSlot;
  reason: string | null;
  href: string;
}

export interface ServiceLanding {
  model: ServicePageModel;
  /** Homepage catalogue entry (icon, number, colour, short copy). */
  catalogue: Service | null;
  /** Page title; also the first line of the H1. */
  title: string;
  category: string;
  headline: string;
  intro: string;
  heroImage: ImageAsset | null;
  /** Repository-only sections are null when no repository copy exists for this service. */
  challenge: ServiceDetail["challenge"] | null;
  approach: ServiceDetail["approach"] | null;
  included: { heading: string; intro?: string; items: ServicePoint[] } | null;
  audience: ServiceDetail["audience"] | null;
  process: {
    heading: string;
    intro: string;
    shape: ServiceDetail["process"]["shape"];
    steps: ProcessStep[];
    note?: string;
  } | null;
  distinction:
    | (ServiceDetail["distinction"] & {
        compare: Service | null;
        compareHref: string;
      })
    | null;
  tools: { name: string; image: ImageAsset | null }[];
  related: RelatedService[];
  faqs: Faq[];
  /** The existing long-form page copy from WordPress, kept on the page. */
  longform: { heading: string; blocks: ContentBlock[] } | null;
  /** Hero and closing call to action. */
  cta: { label: string; href: string; heading: string; body: string };
  /** Fallback SEO when WordPress (Yoast) supplies none. */
  seoFallback: ServiceDetail["seo"] | null;
  /** Which source each section was filled from. */
  sources: Record<string, ContentSource>;
}

const PROCESS_SHAPES = ["sequence", "cycle", "sprint", "pipeline"] as const;

const text = (s: string): ContentBlock => ({
  type: "paragraph",
  content: [{ type: "text", text: s }],
});

export function getServiceDetail(slug: string | null): ServiceDetail | null {
  return slug ? (SERVICE_DETAILS[slug] ?? null) : null;
}

export async function buildServiceLanding(
  model: ServicePageModel,
  catalogueItems: Service[]
): Promise<ServiceLanding> {
  const detail = getServiceDetail(model.catalogueSlug);
  const catalogue =
    catalogueItems.find((s) => s.slug === model.catalogueSlug) ?? null;
  const paths = await getServicePaths();
  const structured = model.source === "structured";
  const sources: Record<string, ContentSource> = {};
  const pick = <T>(
    key: string,
    fromWp: T | null | undefined,
    fromRepo: T | null | undefined
  ): T | null => {
    if (fromWp !== null && fromWp !== undefined) {
      sources[key] = "wordpress";
      return fromWp;
    }
    if (fromRepo !== null && fromRepo !== undefined) {
      sources[key] = "repository";
      return fromRepo;
    }
    return null;
  };

  // Structured fields are owner-written page copy. Legacy Elementor pages
  // only carry one long body, which is kept whole in `longform` below.
  const wpHeadline =
    structured && model.heroHeading && model.heroHeading !== model.title
      ? model.heroHeading
      : null;
  const wpIntroText = inlinesToText(model.heroIntro);
  const wpIntro = structured
    ? wpIntroText || model.shortDescription || null
    : null;

  // A structured entry's own post title is the service name (or the H1
  // name override when the page shows a longer form of it); legacy pages
  // carry SEO-style titles ("Best SEO Agency in Nagpur"), so the reviewed
  // name is used for those.
  const title =
    pick(
      "title",
      structured ? model.displayTitle || model.title || null : null,
      detail?.title
    ) ??
    catalogue?.name ??
    model.title;
  const headline =
    pick("headline", wpHeadline, detail?.headline) ?? model.heroHeading;
  const intro =
    pick("intro", wpIntro, detail?.intro) ??
    (wpIntroText || model.shortDescription || "");

  const challengeBody = pick(
    "challenge",
    model.challenge.length ? model.challenge : null,
    detail?.challenge.body
  );
  const challenge = challengeBody
    ? {
        heading:
          pick(
            "challengeHeading",
            model.challengeHeading,
            detail?.challenge.heading
          ) ?? "The challenge",
        body: challengeBody,
        signs:
          pick(
            "challengeSigns",
            model.challengeSigns.length ? model.challengeSigns : null,
            detail?.challenge.signs
          ) ?? [],
      }
    : null;

  const approach = pick(
    "approach",
    model.approach && model.approach.pillars.length
      ? {
          heading:
            model.approach.heading ??
            detail?.approach.heading ??
            "How it works",
          intro: model.approach.intro ?? detail?.approach.intro ?? "",
          pillars: model.approach.pillars,
        }
      : null,
    detail?.approach
  );

  const included = pick(
    "included",
    structured && model.benefits.length
      ? {
          heading: detail?.included.heading ?? "What's included",
          intro: detail?.included.intro,
          items: model.benefits.map((b) => ({ title: b.title, body: b.body })),
        }
      : null,
    detail?.included
  );

  const audience = pick(
    "audience",
    model.audience.length
      ? {
          heading: detail?.audience.heading ?? "Who it's for",
          items: model.audience,
        }
      : null,
    detail?.audience
  );

  const meta = model.processMeta;
  const process = pick(
    "process",
    structured && model.process.length
      ? {
          heading: meta.heading ?? detail?.process.heading ?? "How we deliver",
          intro: meta.intro ?? detail?.process.intro ?? "",
          shape:
            PROCESS_SHAPES.find((s) => s === meta.shape) ??
            detail?.process.shape ??
            "sequence",
          steps: model.process.map((p) => ({
            title: p.title,
            body: blocksToText(p.body),
            when: p.when,
            you: p.you,
          })),
          note: meta.note ?? detail?.process.note,
        }
      : null,
    detail?.process
  );

  // A structured entry's own tools list first. Legacy pages list their
  // tool stack as the first group of Elementor image boxes, so those cards
  // (with their logos) are the tools.
  const wpTools = model.tools.length
    ? model.tools
    : !structured && model.benefits.length
      ? model.benefits.map((b) => ({ name: b.title, image: b.image ?? null }))
      : null;
  const tools =
    pick(
      "tools",
      wpTools,
      detail?.tools.map((name) => ({ name, image: null as ImageAsset | null }))
    ) ?? [];

  const relatedSlugs =
    pick(
      "related",
      model.relatedServices.length ? model.relatedServices : null,
      detail?.related.map((r) => ({
        slug: r.slug,
        reason: r.reason as string | null,
      }))
    ) ?? [];
  const related: RelatedService[] = [];
  for (const r of relatedSlugs) {
    const s = catalogueItems.find((c) => c.slug === r.slug);
    if (!s || s.slug === model.catalogueSlug) continue;
    related.push({
      slug: s.slug,
      name: s.name,
      number: s.number,
      color: s.color,
      reason: r.reason ?? s.menuDescription,
      href: serviceHref(paths, s.slug),
    });
    if (related.length === 3) break;
  }

  const faqs =
    pick(
      "faqs",
      model.faqs.length ? model.faqs : null,
      detail?.faqs.map((f) => ({
        question: f.question,
        answer: [text(f.answer)],
      }))
    ) ?? [];

  const distinction = detail?.distinction
    ? {
        ...detail.distinction,
        compare:
          catalogueItems.find(
            (c) => c.slug === detail.distinction!.compareSlug
          ) ?? null,
        compareHref: serviceHref(paths, detail.distinction.compareSlug),
      }
    : null;
  if (distinction) sources.distinction = "repository";

  // Keep the page's existing WordPress copy. On a legacy page that is the
  // whole Elementor body (its H1 becomes this section's heading, so the
  // ranking phrase stays on the page); on a structured page, the owner's
  // long description.
  const longBlocks: ContentBlock[] = structured
    ? model.body
    : [
        ...(model.heroIntro.length
          ? [{ type: "paragraph" as const, content: model.heroIntro }]
          : []),
        ...model.body,
        ...(model.process.length
          ? [{ type: "steps" as const, items: model.process }]
          : []),
      ];
  const longform = longBlocks.length
    ? {
        heading: structured
          ? (model.overviewHeading ?? `More about ${title}`)
          : model.heroHeading,
        blocks: longBlocks,
      }
    : null;
  if (longform) sources.longform = "wordpress";

  // Conversion: the button keeps the Book a Free Audit popup ("#contact"
  // href) unless the owner set their own label/URL on a structured entry.
  const customLabel =
    structured && model.cta.label !== DEFAULT_SERVICE_CTA.label
      ? model.cta.label
      : null;
  const cta = {
    label: customLabel ?? "Book a free audit",
    href: model.cta.href,
    heading: model.ctaContent.heading ?? `Let's talk about ${title}`,
    body:
      model.ctaContent.body ??
      "We review where you stand today and tell you what we'd fix first. It's free, and yours to keep either way.",
  };
  sources.cta =
    customLabel || model.ctaContent.heading || model.ctaContent.body
      ? "wordpress"
      : "repository";

  return {
    model,
    catalogue,
    title,
    category: detail?.category ?? "Service",
    headline,
    intro,
    heroImage: model.heroImage,
    challenge,
    approach,
    included,
    audience,
    process,
    distinction,
    tools,
    related,
    faqs,
    longform,
    cta,
    seoFallback: detail?.seo ?? null,
    sources,
  };
}
