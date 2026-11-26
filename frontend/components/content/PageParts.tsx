import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type {
  Breadcrumb,
  Faq,
  ImageAsset,
  Inline,
  PostSummary,
} from "@/types/content";
import { Blocks, ContentImage, Inlines } from "./Blocks";

export function Breadcrumbs({ items }: { items: Breadcrumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="cx-crumbs label">
        {items.map((c, i) =>
          i === items.length - 1 ? (
            <li key={c.path} aria-current="page">
              {c.name}
            </li>
          ) : (
            <li key={c.path}>
              <Link href={c.path}>{c.name}</Link>
            </li>
          )
        )}
      </ol>
    </nav>
  );
}

/** Page hero in the homepage's vocabulary: eyebrow pip, display H1, sub, pill CTAs. */
export function PageHero({
  crumbs,
  eyebrow,
  heading,
  intro,
  children,
  image,
}: {
  crumbs: Breadcrumb[];
  eyebrow: string;
  heading: string;
  intro?: Inline[] | string | null;
  children?: ReactNode;
  image?: ImageAsset | null;
}) {
  return (
    <section className="cx-hero wrap">
      <Breadcrumbs items={crumbs} />
      <div className="eyebrow">
        <span className="pip" aria-hidden="true"></span>
        <span className="label">{eyebrow}</span>
      </div>
      <h1 className="display">{heading}</h1>
      {intro && (typeof intro === "string" ? intro : intro.length) ? (
        <p className="hero-sub">
          {typeof intro === "string" ? intro : <Inlines items={intro} />}
        </p>
      ) : null}
      {children}
      {image ? (
        <div className="cx-hero-image">
          <ContentImage image={image} sizes="100vw" priority />
        </div>
      ) : null}
    </section>
  );
}

export function SectionHead({
  title,
  label,
  id,
}: {
  title: string;
  label?: string;
  id?: string;
}) {
  return (
    <div className="head">
      <h2 id={id}>{title}</h2>
      {label ? <span className="label">{label}</span> : null}
    </div>
  );
}

export function Faqs({ faqs }: { faqs: Faq[] }) {
  if (!faqs.length) return null;
  return (
    <section className="wrap cx-section" aria-labelledby="faq-heading">
      <SectionHead title="Questions" label="FAQ" id="faq-heading" />
      <div className="cx-faqs">
        {faqs.map((f, i) => (
          <details className="cx-faq" key={i}>
            <summary>{f.question}</summary>
            <Blocks blocks={f.answer} />
          </details>
        ))}
      </div>
    </section>
  );
}

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});
export function formatDate(iso: string | null | undefined) {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : dateFmt.format(d);
}

/**
 * A post's card summary: its own meta description when it has one, else
 * the WordPress excerpt, which is cut at a word count, so an ellipsis
 * marks where it stops mid-sentence.
 */
export function postSummaryText(p: PostSummary): string {
  if (p.description) return p.description;
  const e = p.excerpt.trim();
  if (!e) return "";
  return /[.!?…"'”’)]$/.test(e) ? e : `${e}…`;
}

/** The post's topic: its first real category ("blog" is every post's catch-all). */
function primaryCategory(p: PostSummary) {
  return p.categories.find((c) => c.slug !== "blog") ?? null;
}

function PostMeta({ post }: { post: PostSummary }) {
  const category = primaryCategory(post);
  return (
    <div className="cx-card-meta">
      <time className="label" dateTime={post.date}>
        {formatDate(post.date)}
      </time>
      {category ? (
        <Link className="label" href={category.path}>
          {category.name}
        </Link>
      ) : null}
    </div>
  );
}

/**
 * Featured images are shown whole (object-fit: contain) in a fixed 3:2
 * frame: they're designed graphics with text running to the edges, in
 * mixed shapes (3:2, 16:9, ~1.55:1), so cropping to one shape would cut
 * words. The frame keeps every card the same height (no layout shift).
 * Alt is empty: the title right beside it is the link and says the same.
 */
function PostImage({
  post,
  sizes,
  priority,
}: {
  post: PostSummary;
  sizes: string;
  priority: boolean;
}) {
  if (!post.image) return null;
  return (
    <Image src={post.image.url} alt="" fill sizes={sizes} priority={priority} />
  );
}

/**
 * Blog index and archive listing. With `featureFirst` (page 1 of the blog
 * index) the newest post leads as a large feature; the rest form a card
 * grid. Each card is one link (its title, stretched over the card); the
 * category link sits above it.
 */
export function PostList({
  posts,
  featureFirst = false,
}: {
  posts: PostSummary[];
  featureFirst?: boolean;
}) {
  const lead = featureFirst ? posts[0] : undefined;
  const rest = lead ? posts.slice(1) : posts;
  return (
    <>
      {lead ? (
        <article className="cx-feature">
          <div className="cx-feature-media">
            <PostImage
              post={lead}
              sizes="(max-width: 900px) 100vw, 56vw"
              priority
            />
          </div>
          <div className="cx-feature-body">
            <span className="label cx-feature-tag">Latest article</span>
            <PostMeta post={lead} />
            <h2 className="cx-feature-title">
              <Link href={lead.path} className="cx-card-link">
                {lead.title}
              </Link>
            </h2>
            <p className="cx-feature-summary">{postSummaryText(lead)}</p>
            <span className="cx-card-more" aria-hidden="true">
              Read article →
            </span>
          </div>
        </article>
      ) : null}
      {rest.length ? (
        <ul className="cx-post-grid">
          {rest.map((p, i) => (
            <li className="cx-card" key={p.id}>
              <div className="cx-card-media">
                <PostImage
                  post={p}
                  sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
                  priority={!lead && i < 3}
                />
              </div>
              <div className="cx-card-body">
                <PostMeta post={p} />
                <h2 className="cx-card-title">
                  <Link href={p.path} className="cx-card-link">
                    {p.title}
                  </Link>
                </h2>
                <p className="cx-card-summary">{postSummaryText(p)}</p>
                <span className="cx-card-more" aria-hidden="true">
                  Read article →
                </span>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

export function Pager({
  basePath,
  page,
  totalPages,
}: {
  basePath: string;
  page: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;
  const href = (n: number) => (n <= 1 ? basePath : `${basePath}page/${n}/`);
  // Every page when there are few; otherwise first, last and the pages
  // around the current one, with gaps between.
  const show = new Set([1, totalPages, page - 1, page, page + 1]);
  const items: (number | "gap")[] = [];
  for (let n = 1; n <= totalPages; n++) {
    if (totalPages <= 7 || show.has(n)) items.push(n);
    else if (items[items.length - 1] !== "gap") items.push("gap");
  }
  return (
    <nav className="cx-pager" aria-label="Pagination">
      {page > 1 ? (
        <Link className="cx-pager-step" href={href(page - 1)} rel="prev">
          <span aria-hidden="true">←</span>{" "}
          <span className="cx-pager-word">Newer</span>
        </Link>
      ) : (
        <span className="cx-pager-step is-disabled" aria-hidden="true">
          ← <span className="cx-pager-word">Newer</span>
        </span>
      )}
      <ol className="cx-pager-pages">
        {items.map((n, i) =>
          n === "gap" ? (
            <li key={`gap-${i}`} aria-hidden="true">
              …
            </li>
          ) : (
            <li key={n}>
              {n === page ? (
                <span aria-current="page">
                  <span className="sr-only">Page </span>
                  {n}
                </span>
              ) : (
                <Link href={href(n)}>
                  <span className="sr-only">Page </span>
                  {n}
                </Link>
              )}
            </li>
          )
        )}
      </ol>
      {page < totalPages ? (
        <Link className="cx-pager-step" href={href(page + 1)} rel="next">
          <span className="cx-pager-word">Older</span>{" "}
          <span aria-hidden="true">→</span>
        </Link>
      ) : (
        <span className="cx-pager-step is-disabled" aria-hidden="true">
          <span className="cx-pager-word">Older</span> →
        </span>
      )}
    </nav>
  );
}
