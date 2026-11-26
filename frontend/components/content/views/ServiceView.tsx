import Image from "next/image";
import Link from "next/link";
import type { ServicePageModel } from "@/types/content";
import {
  SERVICE_VISUALS,
  type ServiceImage,
  type ServiceVisual,
} from "@/content/service-visuals";
import { LottieVisual } from "@/components/interactions/LottieVisual";
import type { ProcessStep } from "@/types/services";
import { getHomeContent } from "@/lib/content/home";
import {
  buildServiceLanding,
  type ServiceLanding,
} from "@/lib/content/service-landing";
import { blocksToText } from "@/lib/content/text";
import { absoluteUrl } from "@/lib/site";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildServiceSchema,
} from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { Contact } from "@/components/sections/Contact";
import { ServiceIcon } from "@/components/sections/services/ServiceIcon";
import { accentStyle } from "@/components/ui/accent";
import { Blocks, ContentImage } from "../Blocks";
import { Breadcrumbs, Faqs, SectionHead } from "../PageParts";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Service landing page: one template for all nine services, filled per
 * service (lib/content/service-landing.ts). Sections only render when
 * they have real content, so a field nobody has written yet leaves no
 * empty shell behind.
 */
export async function ServiceView({ model }: { model: ServicePageModel }) {
  const home = await getHomeContent();
  const page = await buildServiceLanding(model, home.services.items);
  const { catalogue } = page;
  const visual = model.catalogueSlug
    ? SERVICE_VISUALS[model.catalogueSlug]
    : undefined;

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/services/" },
    { name: page.title, path: model.path },
  ];
  const description =
    model.seo?.description ||
    page.intro ||
    page.seoFallback?.description ||
    null;
  const faqSchema = buildFaqSchema(
    page.faqs.map((f) => ({
      question: f.question,
      answer: blocksToText(f.answer),
    }))
  );

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema(
          crumbs.map((c) => ({ name: c.name, url: absoluteUrl(c.path) }))
        )}
      />
      <JsonLd
        data={buildServiceSchema({
          name: page.title,
          description,
          url: absoluteUrl(model.path),
          serviceType: catalogue?.name ?? null,
        })}
      />
      {faqSchema ? <JsonLd data={faqSchema} /> : null}

      <main
        className="svc"
        style={catalogue ? accentStyle(catalogue.color) : undefined}
        data-service={model.catalogueSlug ?? undefined}
      >
        <ServiceHero page={page} crumbs={crumbs} visual={visual} />
        <Challenge page={page} visual={visual} />
        <Approach page={page} visual={visual} />
        <Included page={page} />
        <Distinction page={page} />
        <Audience page={page} />
        <Process page={page} visual={visual} />
        <Tools page={page} />
        <Longform page={page} />
        <Related page={page} />
        <Faqs faqs={page.faqs} />
        <ServiceCta page={page} />
        <Contact contact={home.contact} />
      </main>
    </>
  );
}

/* ── 1. hero ─────────────────────────────────────────────────────── */

function ServiceHero({
  page,
  crumbs,
  visual,
}: {
  page: ServiceLanding;
  crumbs: { name: string; path: string }[];
  visual?: ServiceVisual;
}) {
  const { catalogue, cta } = page;
  return (
    <section className="svc-hero wrap" data-source={page.sources.headline}>
      <Breadcrumbs items={crumbs} />
      <div className="svc-hero-grid">
        <div className="svc-hero-copy">
          <div className="eyebrow">
            <span className="pip" aria-hidden="true"></span>
            <span className="label">{page.category}</span>
          </div>
          <h1 className="svc-title">
            <span className="svc-title-name">{page.title}</span>
            <span className="svc-title-line">{page.headline}</span>
          </h1>
          {page.intro ? <p className="svc-intro">{page.intro}</p> : null}
          <div className="btns">
            <a href={cta.href} className="btn solid">
              {cta.label}
            </a>
            <Link href="/contact/" className="btn ghost">
              Contact us
            </Link>
          </div>
        </div>

        {catalogue ? (
          <aside className="svc-glance" aria-label="At a glance">
            {page.heroImage ? (
              <div className="svc-glance-image">
                <ContentImage
                  image={page.heroImage}
                  sizes="(max-width: 900px) 100vw, 420px"
                  priority
                />
              </div>
            ) : visual ? (
              <div className="svc-glance-image svc-art">
                <Image
                  src={visual.image.src}
                  alt={visual.image.alt}
                  width={visual.image.width}
                  height={visual.image.height}
                  sizes="(max-width: 900px) 100vw, 420px"
                  priority
                />
              </div>
            ) : (
              <ServiceIcon icon={catalogue.icon} />
            )}
            <span className="label">At a glance</span>
            <p>{catalogue.how}</p>
            <ul className="svc-tags" aria-label="Key deliverables">
              {catalogue.deliverables.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <p className="svc-glance-outcome">{catalogue.outcome}</p>
          </aside>
        ) : null}
      </div>
    </section>
  );
}

/* ── 2. the business challenge ───────────────────────────────────── */

/** A section illustration in the shared frame; lazy-loaded (below the fold). */
function SectionImage({
  image,
  className,
}: {
  image: ServiceImage;
  className: string;
}) {
  return (
    <div className={`${className} svc-art`}>
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes="(max-width: 860px) 100vw, 420px"
      />
    </div>
  );
}

function Challenge({
  page,
  visual,
}: {
  page: ServiceLanding;
  visual?: ServiceVisual;
}) {
  const c = page.challenge;
  if (!c) return null;
  const image = visual?.challenge;
  return (
    <section
      className="wrap svc-section"
      aria-labelledby="svc-challenge"
      data-source={page.sources.challenge}
    >
      <div className="svc-split">
        <div>
          <span className="label svc-kicker">The challenge</span>
          <h2 id="svc-challenge" className="svc-h2">
            {c.heading}
          </h2>
          <div className="svc-prose">
            {c.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
        {c.signs.length || image ? (
          <div className="svc-signs">
            {c.signs.length ? (
              <>
                <span className="label">Signs you need this</span>
                <ul>
                  {c.signs.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </>
            ) : null}
            {image ? (
              <SectionImage image={image} className="svc-challenge-visual" />
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* ── 3. how the service works ────────────────────────────────────── */

function Approach({
  page,
  visual,
}: {
  page: ServiceLanding;
  visual?: ServiceVisual;
}) {
  const a = page.approach;
  if (!a) return null;
  const lottie = visual?.lottie;
  return (
    <section
      className="wrap svc-section"
      aria-labelledby="svc-approach"
      data-source={page.sources.approach}
    >
      <SectionHead title={a.heading} label="How it works" id="svc-approach" />
      {lottie ? (
        // Text first in the markup (and on phones); the animation leads on
        // wider screens, mirroring the hero's text-then-visual layout.
        <div className="svc-approach-intro">
          <p className="svc-lede">{a.intro}</p>
          <div className="svc-approach-visual svc-art">
            <LottieVisual
              name={lottie.name}
              width={lottie.width}
              height={lottie.height}
              still={lottie.still}
            />
          </div>
        </div>
      ) : (
        <p className="svc-lede">{a.intro}</p>
      )}
      <ol className="svc-pillars">
        {a.pillars.map((p, i) => (
          <li key={p.title}>
            <span className="svc-pillar-n" aria-hidden="true">
              {pad(i + 1)}
            </span>
            <h3>{p.title}</h3>
            <p>{p.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ── 4. what is included ─────────────────────────────────────────── */

function Included({ page }: { page: ServiceLanding }) {
  const inc = page.included;
  if (!inc || !inc.items.length) return null;
  return (
    <section
      className="wrap svc-section"
      aria-labelledby="svc-included"
      data-source={page.sources.included}
    >
      <SectionHead
        title={inc.heading}
        label={`${inc.items.length} deliverables`}
        id="svc-included"
      />
      {inc.intro ? <p className="svc-lede">{inc.intro}</p> : null}
      <ul className="svc-included">
        {inc.items.map((item) => (
          <li key={item.title}>
            <h3>{item.title}</h3>
            {item.body ? <p>{item.body}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ── service vs. the one it's confused with ──────────────────────── */

function Distinction({ page }: { page: ServiceLanding }) {
  const d = page.distinction;
  if (!d) return null;
  const otherName = d.compare?.name ?? "the alternative";
  return (
    <section
      className="wrap svc-section"
      aria-labelledby="svc-distinction"
      data-source={page.sources.distinction}
    >
      <div className="svc-compare">
        <div className="svc-compare-head">
          <span className="label svc-kicker">Know the difference</span>
          <h2 id="svc-distinction" className="svc-h2">
            {d.heading}
          </h2>
          <p>{d.body}</p>
        </div>
        <div className="svc-compare-cols">
          <div className="svc-compare-col is-this">
            <h3>{page.title}</h3>
            <ul>
              {d.thisPoints.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
          <div
            className="svc-compare-col"
            style={d.compare ? accentStyle(d.compare.color) : undefined}
          >
            <h3>{otherName}</h3>
            <ul>
              {d.otherPoints.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <Link href={d.compareHref} className="svc-compare-link">
              Explore {otherName} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── 5. who it's for ─────────────────────────────────────────────── */

function Audience({ page }: { page: ServiceLanding }) {
  const a = page.audience;
  if (!a || !a.items.length) return null;
  return (
    <section
      className="wrap svc-section"
      aria-labelledby="svc-audience"
      data-source={page.sources.audience}
    >
      <SectionHead title={a.heading} label="A good fit" id="svc-audience" />
      <ul className="svc-audience">
        {a.items.map((item) => (
          <li key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ── 6. process: drawn to match how the service actually runs ───── */

const SHAPE_LABEL = {
  sequence: "Setup, then upkeep",
  cycle: "Repeats every month",
  sprint: "Set up once, then loop",
  pipeline: "Stage by stage",
} as const;

function Process({
  page,
  visual,
}: {
  page: ServiceLanding;
  visual?: ServiceVisual;
}) {
  const p = page.process;
  if (!p || !p.steps.length) return null;
  const image = visual?.process;
  return (
    <section
      className="wrap svc-section"
      aria-labelledby="svc-process"
      data-source={page.sources.process}
    >
      <SectionHead
        title={p.heading}
        label={SHAPE_LABEL[p.shape]}
        id="svc-process"
      />
      {p.intro && image ? (
        // Text then image, mirroring "How it works" (image then text).
        <div className="svc-process-intro">
          <p className="svc-lede">{p.intro}</p>
          <SectionImage image={image} className="svc-process-visual" />
        </div>
      ) : p.intro ? (
        <p className="svc-lede">{p.intro}</p>
      ) : null}
      {p.shape === "pipeline" ? (
        <Pipeline steps={p.steps} />
      ) : p.shape === "sprint" ? (
        <Sprint steps={p.steps} />
      ) : p.shape === "cycle" ? (
        <Cycle steps={p.steps} />
      ) : (
        <Sequence steps={p.steps} />
      )}
      {p.note ? <p className="svc-process-note">{p.note}</p> : null}
    </section>
  );
}

function Sequence({ steps }: { steps: ProcessStep[] }) {
  return (
    <ol className="svc-seq">
      {steps.map((s, i) => (
        <li key={s.title}>
          <span className="svc-seq-n" aria-hidden="true">
            {pad(i + 1)}
          </span>
          <div>
            {s.when ? <span className="svc-when">{s.when}</span> : null}
            <h3>{s.title}</h3>
            <p>{s.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Cycle({ steps }: { steps: ProcessStep[] }) {
  return (
    <div className="svc-cycle">
      <ol>
        {steps.map((s, i) => (
          <li key={s.title}>
            <span className="svc-cycle-n" aria-hidden="true">
              {pad(i + 1)}
            </span>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
          </li>
        ))}
      </ol>
      <p className="svc-cycle-loop" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path
            d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Back to step 01 next month
      </p>
    </div>
  );
}

/** First half: one-off setup. Second half: the loop that repeats. */
function Sprint({ steps }: { steps: ProcessStep[] }) {
  const split = Math.max(1, Math.floor(steps.length / 2));
  const setup = steps.slice(0, split);
  const loop = steps.slice(split);
  const step = (s: ProcessStep, i: number) => (
    <li key={s.title}>
      <span className="svc-when">{s.when ?? `Step ${pad(i + 1)}`}</span>
      <h3>{s.title}</h3>
      <p>{s.body}</p>
    </li>
  );
  return (
    <div className="svc-sprint">
      <div className="svc-sprint-phase">
        <span className="label">Set up once</span>
        <ol>{setup.map((s, i) => step(s, i))}</ol>
      </div>
      <div className="svc-sprint-phase is-loop">
        <span className="label">Then repeat</span>
        <ol start={setup.length + 1}>
          {loop.map((s, i) => step(s, i + setup.length))}
        </ol>
      </div>
    </div>
  );
}

function Pipeline({ steps }: { steps: ProcessStep[] }) {
  return (
    <ol className="svc-pipe">
      {steps.map((s, i) => (
        <li key={s.title}>
          <span className="svc-pipe-n" aria-hidden="true">
            {pad(i + 1)}
          </span>
          <h3>{s.title}</h3>
          <p className="svc-pipe-us">
            <b>We</b>
            {s.body}
          </p>
          {s.you ? (
            <p className="svc-pipe-you">
              <b>You</b>
              {s.you}
            </p>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

/* ── tools named on the service's own page ───────────────────────── */

function Tools({ page }: { page: ServiceLanding }) {
  if (!page.tools.length) return null;
  return (
    <section
      className="wrap svc-section svc-tools-section"
      aria-labelledby="svc-tools"
      data-source={page.sources.tools}
    >
      <div className="svc-tools">
        <h2 id="svc-tools" className="label">
          Tools we work with
        </h2>
        <ul>
          {page.tools.map((t) => (
            <li key={t.name}>{t.name}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ── the page's existing WordPress copy ──────────────────────────── */

function Longform({ page }: { page: ServiceLanding }) {
  const l = page.longform;
  if (!l) return null;
  return (
    <section
      className="wrap svc-section"
      aria-label="Full service overview"
      data-source={page.sources.longform}
    >
      <details className="svc-longform">
        <summary>
          <span className="label">Service overview</span>
          <span className="svc-longform-title">
            Read the full {page.title} overview
          </span>
        </summary>
        <div className="svc-longform-body">
          <h2 className="svc-h2">{l.heading}</h2>
          <Blocks blocks={l.blocks} />
        </div>
      </details>
    </section>
  );
}

/* ── 7. related services ─────────────────────────────────────────── */

function Related({ page }: { page: ServiceLanding }) {
  if (!page.related.length) return null;
  return (
    <section
      className="wrap svc-section"
      aria-labelledby="svc-related"
      data-source={page.sources.related}
    >
      <SectionHead
        title="Works well with"
        label="Related services"
        id="svc-related"
      />
      <ul className="svc-related">
        {page.related.map((r) => (
          <li key={r.slug} style={accentStyle(r.color)}>
            <Link href={r.href}>
              <span className="svc-related-name">{r.name}</span>
              {r.reason ? (
                <span className="svc-related-why">{r.reason}</span>
              ) : null}
              <span className="svc-related-cta">
                View service <span aria-hidden="true">→</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ── 9. conversion ───────────────────────────────────────────────── */

function ServiceCta({ page }: { page: ServiceLanding }) {
  const { cta } = page;
  return (
    <section
      className="wrap svc-section"
      id="audit"
      aria-labelledby="svc-cta"
      data-source={page.sources.cta}
    >
      <div className="svc-cta">
        <span className="label">Free audit, no strings</span>
        <h2 id="svc-cta" className="display">
          {cta.heading}
          <span className="crimson">.</span>
        </h2>
        <p>{cta.body}</p>
        <div className="btns">
          <a href={cta.href} className="btn solid">
            {cta.label}
          </a>
          <Link href="/contact/" className="btn ghost">
            Contact us
          </Link>
        </div>
      </div>
    </section>
  );
}
