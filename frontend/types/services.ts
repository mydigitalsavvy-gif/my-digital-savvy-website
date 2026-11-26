/**
 * Service landing page content model (the nine /services/ pages).
 *
 * Every field can come from two places, merged per field by
 * lib/content/service-landing.ts:
 *   1. WordPress  (the structured `service` post type, when the owner
 *                  publishes a value for that field)
 *   2. Repository (content/services.ts, reviewed editorial copy that ships
 *                  with the code and fills any field WordPress leaves empty)
 *
 * The page itself only exists when WordPress has a published page for the
 * service (see getServicePage). Repository copy never creates a page on its
 * own, it only completes one.
 */

export interface ServicePoint {
  title: string;
  body: string;
}

/**
 * How the delivery process is drawn. Different services genuinely run
 * differently, so the process section is not one shared diagram:
 *   sequence  one-off setup that settles into upkeep (Local SEO, SEO)
 *   cycle     a repeating monthly loop (social management, YouTube)
 *   sprint    a test, read, adjust loop on paid media (social ads, Google Ads)
 *   pipeline  a production line with a hand-off at each stage (design,
 *             video, websites), showing what the client does at each step
 */
export type ProcessShape = "sequence" | "cycle" | "sprint" | "pipeline";

export interface ProcessStep extends ServicePoint {
  /** Short timing or phase tag, e.g. "Month 1", "Weekly". Never a promise. */
  when?: string;
  /** Pipeline only: what the client contributes at this stage. */
  you?: string;
}

export interface ServiceDetail {
  /** Catalogue slug (content/home.ts services.items[].slug). */
  slug: string;
  /** Page title, also the first line of the H1. */
  title: string;
  /** Short category tag shown in the hero eyebrow and the hub. */
  category: string;
  /** Second line of the H1: what the service does for the business. */
  headline: string;
  intro: string;
  challenge: { heading: string; body: string[]; signs: string[] };
  approach: { heading: string; intro: string; pillars: ServicePoint[] };
  included: { heading: string; intro?: string; items: ServicePoint[] };
  audience: { heading: string; items: ServicePoint[] };
  process: {
    heading: string;
    intro: string;
    shape: ProcessShape;
    steps: ProcessStep[];
    /** One line under the diagram, e.g. what repeats. */
    note?: string;
  };
  /** Side-by-side with the service people most often confuse it with. */
  distinction?: {
    heading: string;
    body: string;
    compareSlug: string;
    thisPoints: string[];
    otherPoints: string[];
  };
  /** Tools named on the agency's own published service page. */
  tools: string[];
  /** Two or three genuinely related services, with why they pair. */
  related: { slug: string; reason: string }[];
  faqs: { question: string; answer: string }[];
  /** Used only when WordPress (Yoast) has no title/description. */
  seo: { title: string; description: string };
}

/** Where a rendered section's content came from. */
export type ContentSource = "wordpress" | "repository";
