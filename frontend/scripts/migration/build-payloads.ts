/**
 * Phase 6 — batch 1 migration payloads (READ-ONLY against WordPress).
 *
 *   pnpm migrate:build [--source https://cms.mydigitalsavvy.com/wp-json]
 *
 * Since the cutover WordPress lives on the CMS host; mydigitalsavvy.com
 * is the Next.js site and has no /wp-json.
 *
 * Reads the 13 legacy service/location pages from the WordPress REST API
 * and writes one import-ready DRAFT payload per page to
 * ../wordpress/migration/batch-1/. Content is extracted with the same
 * parser the site uses (lib/wordpress/html-blocks.ts): no Elementor
 * markup, no invented copy.
 *
 * Service payloads reproduce what each service page renders TODAY, so
 * importing them changes nothing visible:
 *   - post title       the approved service name (APPROVED_SERVICE_NAMES)
 *   - hero             the reviewed name line, headline and intro
 *                      (content/services.ts), not the old Elementor H1
 *   - landing sections the reviewed copy in content/services.ts
 *   - tools            the page's Elementor tool-logo cards (with their
 *                      existing media-library logos), else the reviewed list
 *   - benefits         the reviewed deliverables ("What's included")
 *   - overview         the old Elementor H1 + body, kept whole
 *   - Yoast meta       copied from the live page, unchanged
 * Related services need post IDs that only exist after import, so they
 * travel as `relations` and are linked by the importer's second pass.
 * The existing Elementor pages, their titles, IDs and URLs are not touched.
 */
import fs from "node:fs";
import path from "node:path";
import { parse } from "node-html-parser";
import { LEGACY_PAGE_KINDS } from "@/config/legacy-pages";
import {
  htmlToBlocks,
  htmlToText,
  inlineText,
} from "@/lib/wordpress/html-blocks";
import { splitHero } from "@/lib/wordpress/hero";
import {
  blocksToHtml,
  inlinesToHtml,
  stepsToHtml,
} from "@/lib/content/html-serialize";
import { SERVICE_DETAILS } from "@/content/services";
import { homeContent } from "@/content/home";
import type { ContentBlock } from "@/types/content";

/**
 * The nine approved service names (owner decision, Phase 3B). They become
 * the post titles of the new `service` entries. Existing Elementor page
 * titles and Yoast titles are NOT changed.
 */
const APPROVED_SERVICE_NAMES: Record<string, string> = {
  "local-seo-gmb-optimization": "Local SEO & GMB Optimization",
  "social-media-management": "Social Media Management",
  "social-media-marketing": "Social Media Marketing",
  "search-engine-optimization": "Search Engine Optimization",
  "search-engine-marketing": "Search Engine Marketing",
  "graphic-designing": "Graphic Designing",
  "website-development": "Website Development",
  "video-editing": "Video Editing",
  "youtube-management": "YouTube Management",
};

/** Plain reviewed text → one escaped <p> (for rich-text fields). */
const p = (text: string) =>
  blocksToHtml([{ type: "paragraph", content: [{ type: "text", text }] }]);

const DEFAULT_CTA_BODY =
  "We review where you stand today and tell you what we'd fix first. It's free, and yours to keep either way.";

const args = process.argv.slice(2);
const SOURCE = (
  args[args.indexOf("--source") + 1] && args.includes("--source")
    ? args[args.indexOf("--source") + 1]
    : "https://cms.mydigitalsavvy.com/wp-json"
).replace(/\/$/, "");
const OUT = path.resolve(__dirname, "../../../wordpress/migration/batch-1");
/** --kind service|location rebuilds only that kind; other payloads and their manifest rows stay as they are. */
const KIND = args.includes("--kind")
  ? args[args.indexOf("--kind") + 1]
  : undefined;
if (KIND && KIND !== "service" && KIND !== "location")
  throw new Error(`--kind must be "service" or "location", got "${KIND}"`);

interface WPPageRaw {
  id: number;
  slug: string;
  link: string;
  modified: string;
  featured_media: number;
  title: { rendered: string };
  content: { rendered: string };
  yoast_head_json?: {
    title?: string;
    description?: string;
    og_title?: string;
    og_description?: string;
    og_image?: { url: string }[];
    robots?: { index?: string };
  };
}

const DROPPED_WIDGETS: Record<string, string> = {
  ".elementor-widget-counter": "counter (no verifiable number)",
  ".elementor-widget-button": "button (CTA is design-owned)",
  ".elementor-widget-wpr-dual-button": "button (CTA is design-owned)",
  ".elementor-widget-social-icons": "social icons (site-wide footer)",
  ".elementor-widget-shortcode": "shortcode",
  ".elementor-widget-html": "custom HTML",
};

function droppedByDesign(html: string) {
  const root = parse(html);
  const out: { widget: string; text: string }[] = [];
  for (const [sel, label] of Object.entries(DROPPED_WIDGETS)) {
    for (const el of root.querySelectorAll(sel)) {
      const text = el.text.replace(/\s+/g, " ").trim();
      out.push({ widget: label, text: text.slice(0, 120) });
    }
  }
  return out;
}

async function getJson<T>(url: string): Promise<T> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (res.ok) return (await res.json()) as T;
    if (res.status < 500) throw new Error(`${res.status} for ${url}`);
    await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
  }
  throw new Error(`failed: ${url}`);
}

function stepsOf(body: ContentBlock[]) {
  const i = body.findIndex((b) => b.type === "steps");
  if (i === -1)
    return {
      steps: [] as { title: string; body: ContentBlock[] }[],
      rest: body,
    };
  const block = body[i];
  const rest = [...body.slice(0, i), ...body.slice(i + 1)];
  return { steps: block.type === "steps" ? block.items : [], rest };
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const targets = Object.entries(LEGACY_PAGE_KINDS).filter(
    ([, v]) =>
      (v.kind === "service" || v.kind === "location") &&
      (!KIND || v.kind === KIND)
  );
  const manifest: unknown[] = [];

  for (const [slug, cfg] of targets) {
    const [page] = await getJson<WPPageRaw[]>(
      `${SOURCE}/wp/v2/pages?slug=${slug}&_fields=id,slug,link,modified,featured_media,title,content,yoast_head_json`
    );
    if (!page) {
      console.warn(`skip ${slug}: not found`);
      continue;
    }
    const pageTitle = htmlToText(page.title.rendered);
    const { blocks, faqs } = htmlToBlocks(page.content.rendered);
    const hero = splitHero(blocks, pageTitle, page.yoast_head_json?.title);
    const { steps, rest: afterSteps } = stepsOf(hero.body);
    // Same rule as the site adapter: first image/icon-box group = service benefits.
    const cardsIdx =
      cfg.kind === "service"
        ? afterSteps.findIndex((b) => b.type === "cards")
        : -1;
    const cardsBlock = cardsIdx !== -1 ? afterSteps[cardsIdx] : null;
    const rest =
      cardsIdx !== -1
        ? [...afterSteps.slice(0, cardsIdx), ...afterSteps.slice(cardsIdx + 1)]
        : afterSteps;
    const benefits =
      cardsBlock && cardsBlock.type === "cards"
        ? cardsBlock.items.map((c) => ({
            title: c.title,
            body: inlineText(c.body),
            image_url: c.image?.url ?? null,
          }))
        : [];
    const publicPath = new URL(page.link).pathname;
    const y = page.yoast_head_json ?? {};

    const meta = {
      _yoast_wpseo_title: y.title ?? "",
      _yoast_wpseo_metadesc: y.description ?? "",
      "_yoast_wpseo_opengraph-title": y.og_title ?? "",
      "_yoast_wpseo_opengraph-description": y.og_description ?? "",
      "_yoast_wpseo_opengraph-image": y.og_image?.[0]?.url ?? "",
      "_yoast_wpseo_meta-robots-noindex":
        y.robots?.index === "noindex" ? "1" : "",
    };
    const faqRows = faqs.map((f) => ({
      question: f.question,
      answer: blocksToHtml(f.answer),
    }));
    const gaps: string[] = [];

    let body: Record<string, unknown>;
    let restBase: string;
    let relations: Record<string, unknown> | undefined;
    let names: Record<string, string> | undefined;
    let sources: Record<string, string> | undefined;
    if (cfg.kind === "service") {
      restBase = "services";
      const catSlug = cfg.catalogueSlug ?? "";
      const detail = SERVICE_DETAILS[catSlug];
      const item = homeContent.services.items.find((i) => i.slug === catSlug);
      const name = APPROVED_SERVICE_NAMES[catSlug];
      if (!detail || !item || !name)
        throw new Error(
          `${slug}: catalogue slug "${catSlug}" has no reviewed copy, catalogue entry or approved name`
        );
      if (item.name !== name)
        throw new Error(
          `${slug}: homepage catalogue name "${item.name}" differs from the approved name "${name}"`
        );
      // Tool-logo cards from the Elementor page with their logos (the
      // importer resolves each logo to its existing media-library ID);
      // otherwise the reviewed tools list.
      const tools = benefits.length
        ? benefits.map((b) => ({ name: b.title, logo_url: b.image_url }))
        : detail.tools.map((t) => ({ name: t, logo_url: null }));
      // The overview panel keeps the page's whole Elementor copy exactly as
      // the site shows it today: intro, body, then the old process steps.
      const overview: ContentBlock[] = [
        ...(hero.intro.length
          ? [{ type: "paragraph" as const, content: hero.intro }]
          : []),
        ...rest,
      ];
      const longDescription =
        blocksToHtml(overview) +
        (steps.length ? "\n" + stepsToHtml(steps) : "");
      const extraCards = rest.filter((b) => b.type === "cards").length;
      body = {
        status: "draft",
        title: name,
        slug,
        featured_media: page.featured_media || 0,
        acf: {
          public_path: publicPath,
          previous_paths: [],
          catalogue_slug: catSlug,
          hero: {
            // Set only when the H1 shows a longer form of the name.
            title: detail.title !== name ? detail.title : "",
            headline: detail.headline,
            intro: detail.intro,
            image: page.featured_media || null,
          },
          // Same text the homepage panel shows today.
          short_description: item.sub,
          overview_heading: hero.heading,
          long_description: longDescription,
          benefits: detail.included.items.map((i) => ({
            title: i.title,
            body: i.body,
          })),
          process: detail.process.steps.map((s) => ({
            title: s.title,
            body: p(s.body),
            when: s.when ?? "",
            you: s.you ?? "",
          })),
          process_heading: detail.process.heading,
          process_intro: detail.process.intro,
          process_shape: detail.process.shape,
          process_note: detail.process.note ?? "",
          // The page's own FAQs when it has any (none of the nine do today).
          faqs: faqRows.length
            ? faqRows
            : detail.faqs.map((f) => ({
                question: f.question,
                answer: p(f.answer),
              })),
          challenge_heading: detail.challenge.heading,
          challenge: detail.challenge.body.map(p).join("\n"),
          challenge_signs: detail.challenge.signs.map((sign) => ({ sign })),
          approach: {
            heading: detail.approach.heading,
            intro: detail.approach.intro,
            pillars: detail.approach.pillars.map((x) => ({
              title: x.title,
              body: x.body,
            })),
          },
          audience: detail.audience.items.map((x) => ({
            title: x.title,
            body: x.body,
          })),
          tools,
          related_case_studies: [],
          industries: [],
          cta: {
            label: "Book a free audit",
            url: "#contact",
            heading: `Let's talk about ${detail.title}`,
            body: DEFAULT_CTA_BODY,
          },
        },
        meta,
      };
      // Pass 2 of the importer: catalogue slug → the imported entry's ID.
      relations = {
        related_services: detail.related.map((r) => ({
          catalogue_slug: r.slug,
          reason: r.reason,
        })),
      };
      names = {
        existing_elementor_page_title: pageTitle,
        approved_service_name: name,
        new_entry_post_title: name,
        visible_h1_name_line: detail.title,
        visible_h1_headline: detail.headline,
        previous_elementor_h1: hero.heading,
        yoast_seo_title: y.title ?? "",
      };
      sources = {
        "title, catalogue_slug": "approved names, config/legacy-pages.ts",
        "hero, challenge*, approach, audience, process*, benefits, cta, relations":
          "content/services.ts (the reviewed copy the site renders today)",
        faqs: faqRows.length
          ? "Elementor page"
          : "content/services.ts (the page has no FAQs)",
        tools: benefits.length
          ? "Elementor tool-logo cards, existing media logos"
          : "content/services.ts (the page has no tool cards)",
        short_description: "content/home.ts (homepage panel text)",
        "overview_heading, long_description":
          "Elementor page (old H1, intro, body, old process steps)",
        meta: "live Yoast values, unchanged",
      };
      gaps.push(
        "No CMS field, stays in content/services.ts: hero category tag, " +
          "'What's included' and 'Who it's for' headings, the comparison " +
          "panel, fallback SEO title/description"
      );
      gaps.push(
        "related_case_studies / industries (no case studies or industries exist yet)"
      );
      if (extraCards)
        gaps.push(
          `long_description: ${extraCards} further card group(s) flattened to headings`
        );
    } else {
      restBase = "location-pages";
      body = {
        status: "draft",
        title: pageTitle,
        slug,
        content: blocksToHtml(rest),
        acf: {
          public_path: publicPath,
          previous_paths: [],
          city: cfg.city ?? "",
          intro: inlineText(hero.intro),
          services_offered: [],
          local_proof: "",
          faqs: faqRows,
        },
        meta,
      };
      // Location pages render their hero H1 from the post title; keep the live H1 there.
      (body as { title: string }).title = hero.heading;
      gaps.push("services_offered (link after services are imported)");
      gaps.push("local_proof (no verifiable local proof on the page)");
      if (steps.length)
        gaps.push(
          "process steps found on a location page: flattened into the body"
        );
      if (steps.length)
        (body as { content: string }).content +=
          "\n" + blocksToHtml([{ type: "steps", items: steps }]);
    }

    const payload = {
      batch: 1,
      source: {
        page_id: page.id,
        url: page.link,
        modified: page.modified,
        kind: cfg.kind,
      },
      target: {
        post_type: cfg.kind === "service" ? "service" : "location_page",
        rest_base: restBase,
      },
      body,
      ...(relations ? { relations } : {}),
      review: {
        status: "PENDING_EDITORIAL_REVIEW",
        h1: hero.heading,
        ...(names ? { names } : {}),
        ...(sources ? { sources } : {}),
        editorial_gaps: gaps,
        dropped_by_design: droppedByDesign(page.content.rendered),
        stats: {
          body_blocks: rest.length,
          process_steps: steps.length,
          faqs: faqRows.length,
          images: rest.filter((b) => b.type === "image").length,
          benefits: benefits.length,
          // Service payloads: what the new entry carries.
          ...(cfg.kind === "service"
            ? (() => {
                const a = (body as { acf: Record<string, unknown[]> }).acf;
                const tools = a.tools as { logo_url: string | null }[];
                return {
                  entry_deliverables: a.benefits.length,
                  entry_process_steps: a.process.length,
                  entry_faqs: a.faqs.length,
                  entry_tools: tools.length,
                  entry_tool_logos: tools.filter((t) => t.logo_url).length,
                  entry_related: (
                    relations?.related_services as unknown[] | undefined
                  )?.length,
                };
              })()
            : {}),
        },
      },
    };
    fs.writeFileSync(
      path.join(OUT, `${slug}.json`),
      JSON.stringify(payload, null, 2) + "\n"
    );
    manifest.push({
      slug,
      kind: cfg.kind,
      page_id: page.id,
      h1: hero.heading,
      intro: inlinesToHtml(hero.intro).slice(0, 80),
      ...payload.review.stats,
      gaps: gaps.length,
      dropped: payload.review.dropped_by_design.length,
    });
    console.log(
      `✓ ${slug} (${cfg.kind}) — ${rest.length} blocks, ${steps.length} steps, ${faqRows.length} FAQs`
    );
  }

  // With --kind, keep the other kind's manifest rows from the last build.
  const manifestPath = path.join(OUT, "manifest.json");
  const previous = fs.existsSync(manifestPath)
    ? (JSON.parse(fs.readFileSync(manifestPath, "utf8")) as {
        pages?: { slug: string; kind: string }[];
        builds?: unknown[];
      })
    : {};
  const kept = KIND
    ? (previous.pages ?? []).filter((p) => p.kind !== KIND)
    : [];
  const order = Object.keys(LEGACY_PAGE_KINDS);
  const pages = [...(manifest as { slug: string }[]), ...kept].sort(
    (a, b) => order.indexOf(a.slug) - order.indexOf(b.slug)
  );
  const generated = new Date().toISOString();
  fs.writeFileSync(
    manifestPath,
    JSON.stringify(
      {
        generated,
        source: SOURCE,
        status: "NOT IMPORTED — drafts only, requires approval",
        builds: [
          ...(KIND ? (previous.builds ?? []) : []),
          { generated, source: SOURCE, kinds: KIND ?? "service+location" },
        ],
        pages,
      },
      null,
      2
    ) + "\n"
  );
  console.log(`\nWrote ${manifest.length} payloads to ${OUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
