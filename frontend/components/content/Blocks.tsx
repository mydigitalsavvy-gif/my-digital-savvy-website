import Image from "next/image";
import Link from "next/link";
import { Fragment, type CSSProperties } from "react";
import type {
  CardItem,
  ContentBlock,
  ImageAsset,
  Inline,
} from "@/types/content";
import { blocksToText, inlinesToText } from "@/lib/content/text";

/** Typed inline content → elements. No HTML strings are ever injected. */
export function Inlines({ items }: { items: Inline[] }) {
  return (
    <>
      {items.map((it, i) => {
        switch (it.type) {
          case "text":
            return <Fragment key={i}>{it.text}</Fragment>;
          case "break":
            return <br key={i} />;
          case "strong":
            return (
              <strong key={i}>
                <Inlines items={it.children} />
              </strong>
            );
          case "em":
            return (
              <em key={i}>
                <Inlines items={it.children} />
              </em>
            );
          case "link":
            return it.external ? (
              <a
                key={i}
                href={it.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Inlines items={it.children} />
              </a>
            ) : it.href.startsWith("/") ? (
              // No prefetch: CMS links aren't guaranteed to exist (some
              // legacy content links are broken), and prefetching them adds
              // background 404s. Navigation itself is unchanged.
              <Link key={i} href={it.href} prefetch={false}>
                <Inlines items={it.children} />
              </Link>
            ) : (
              <a key={i} href={it.href}>
                <Inlines items={it.children} />
              </a>
            );
        }
      })}
    </>
  );
}

export function ContentImage({
  image,
  sizes = "(max-width: 900px) 100vw, 72ch",
  priority = false,
}: {
  image: ImageAsset;
  sizes?: string;
  priority?: boolean;
}) {
  // Intrinsic dimensions from WordPress keep layout stable (no CLS).
  const width = image.width ?? 1200;
  const height = image.height ?? Math.round(width * 0.5625);
  return (
    <Image
      src={image.url}
      alt={image.alt}
      width={width}
      height={height}
      sizes={sizes}
      priority={priority}
      style={{ width: "100%", height: "auto" }}
    />
  );
}

/**
 * "default": every content page. "article": blog posts, which also lay out
 * image/text pairs, size images to their own resolution and keep tables.
 */
export type BlocksVariant = "default" | "article";

/** Structured blocks → MDS article typography. */
export function Blocks({
  blocks,
  className = "cx-body",
  variant = "default",
}: {
  blocks: ContentBlock[];
  className?: string;
  variant?: BlocksVariant;
}) {
  if (!blocks.length) return null;
  return (
    <div className={className}>
      {blocks.map((b, i) =>
        i === 0 && variant === "article" && isLede(b) ? (
          <p key={i} className="cx-lede">
            <Inlines items={b.content} />
          </p>
        ) : (
          <Block key={i} block={b} variant={variant} />
        )
      )}
    </div>
  );
}

/**
 * An article that opens with a short paragraph shows it as the standfirst
 * (larger, brighter); a long opening paragraph stays body text, where the
 * larger size would read as a wall of text.
 */
function isLede(
  b: ContentBlock
): b is Extract<ContentBlock, { type: "paragraph" }> {
  return b.type === "paragraph" && inlinesToText(b.content).length <= 400;
}

/* ── article images, pairs and tables ─────────────────────────────── */

/**
 * An article image's own size. Some page-builder images reach the markup
 * without width/height; WordPress names its resized files
 * "<name>-<width>x<height>.<ext>", so that suffix gives the real size
 * (no stretching past it, and the right box reserved before it loads).
 */
function articleDims(image: ImageAsset): { width: number; height: number } {
  if (image.width && image.height)
    return { width: image.width, height: image.height };
  const m = /-(\d{2,5})x(\d{2,5})\.\w+$/.exec(image.url.split("?")[0]);
  if (m) return { width: Number(m[1]), height: Number(m[2]) };
  const width = image.width ?? 1200;
  return { width, height: image.height ?? Math.round(width * 0.5625) };
}

/**
 * An article image at no more than its own resolution, and under a height
 * cap (portrait infographics), shrinking proportionally: never stretched,
 * never cropped. The box is sized from the image's own dimensions, so it
 * is reserved before the file arrives (no layout shift).
 */
function ArticleImage({ image, sizes }: { image: ImageAsset; sizes: string }) {
  const { width, height } = articleDims(image);
  return (
    <Image
      src={image.url}
      alt={image.alt}
      width={width}
      height={height}
      sizes={sizes}
      className="cx-article-img"
      style={
        {
          "--img-w": `${width}px`,
          "--img-r": (width / height).toFixed(4),
        } as CSSProperties
      }
    />
  );
}

function ArticleFigure({
  image,
  caption,
  className,
  sizes,
}: {
  image: ImageAsset;
  caption: Inline[] | null;
  className: string;
  sizes: string;
}) {
  return (
    <figure className={className}>
      <ArticleImage image={image} sizes={sizes} />
      {caption ? (
        <figcaption>
          <Inlines items={caption} />
        </figcaption>
      ) : null}
    </figure>
  );
}

/**
 * Side by side only when the text is long enough to sit beside the image;
 * a short paragraph next to a tall picture would leave a hole, so those
 * stack (text, then image). Estimated from the text length and the image's
 * own proportions at the pair's widths (text column ~560px, image ~440px).
 */
function mediaLayout(b: Extract<ContentBlock, { type: "media" }>) {
  const { width: w, height: h } = articleDims(b.image);
  const imageH = Math.min((Math.min(560, w) * h) / w, 700);
  let textH = 0;
  let pCount = 0;
  let listCount = 0;
  for (const c of b.content) {
    if (c.type === "list") {
      listCount++;
      textH += c.items.reduce(
        (s, it) => s + Math.ceil(inlinesToText(it).length / 58) * 28 + 8,
        0
      );
    } else if (c.type === "heading") {
      textH += 56 + Math.ceil(blocksToText([c]).length / 36) * 32;
    } else if (c.type === "paragraph") {
      pCount++;
      textH += Math.ceil(blocksToText([c]).length / 66) * 30;
    }
    textH += 19;
  }
  // For short text/image pairs, stack so two columns do not leave massive dead space.
  const isTooShort =
    textH < 180 || (pCount <= 1 && listCount === 0 && textH < imageH * 0.7);
  const split = !isTooShort && textH >= imageH * 0.5;
  const sticky = split && textH > imageH * 1.4;
  return { split, sticky };
}

function MediaPair({
  block,
}: {
  block: Extract<ContentBlock, { type: "media" }>;
}) {
  const { split, sticky } = mediaLayout(block);
  const text = block.content.map((c, i) => (
    <Block key={i} block={c} variant="article" />
  ));
  const figure = (
    <ArticleFigure
      image={block.image}
      caption={block.caption}
      className="cx-media-figure"
      sizes={
        split
          ? "(max-width: 860px) 100vw, (max-width: 1560px) 50vw, 760px"
          : "(max-width: 860px) 100vw, (max-width: 1560px) 95vw, 1200px"
      }
    />
  );
  return (
    <>
      {/* headings that sat above the image stay with the reading column */}
      {block.lead.map((c, i) => (
        <Block key={`lead-${i}`} block={c} variant="article" />
      ))}
      <div
        className={[
          "cx-media",
          split ? "is-split" : "is-stacked",
          split ? `is-image-${block.imageSide}` : "",
          split && sticky ? "is-sticky" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {/* text first in the markup: phones and screen readers read the
            explanation, then its picture */}
        <div className="cx-media-text">{text}</div>
        {figure}
      </div>
    </>
  );
}

function TableBlock({
  block,
}: {
  block: Extract<ContentBlock, { type: "table" }>;
}) {
  // Column names, shown beside each value when phones stack the rows into
  // cards (CSS, from data-label). The explicit roles keep the table's
  // semantics for screen readers when that stacking changes its display.
  const labels = block.head?.map((c) => inlinesToText(c)) ?? [];
  return (
    // scrolls sideways on its own if it ever has to, never the page
    <div
      className="cx-table-wrap"
      role="region"
      aria-label="Table"
      tabIndex={0}
    >
      <table className="cx-table" role="table">
        {block.head ? (
          <thead role="rowgroup">
            <tr role="row">
              {block.head.map((c, i) => (
                <th key={i} scope="col" role="columnheader">
                  <Inlines items={c} />
                </th>
              ))}
            </tr>
          </thead>
        ) : null}
        <tbody role="rowgroup">
          {block.rows.map((r, i) => (
            <tr key={i} role="row">
              {r.map((c, k) => (
                <td
                  key={k}
                  role="cell"
                  data-label={k > 0 && labels[k] ? labels[k] : undefined}
                >
                  <Inlines items={c} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Block({
  block,
  variant = "default",
}: {
  block: ContentBlock;
  variant?: BlocksVariant;
}) {
  switch (block.type) {
    case "heading": {
      const Tag = `h${block.level}` as "h2" | "h3" | "h4";
      return (
        <Tag>
          <Inlines items={block.content} />
        </Tag>
      );
    }
    case "paragraph":
      return (
        <p>
          <Inlines items={block.content} />
        </p>
      );
    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag>
          {block.items.map((item, i) => (
            <li key={i}>
              <Inlines items={item} />
            </li>
          ))}
        </Tag>
      );
    }
    case "image":
      return variant === "article" ? (
        <ArticleFigure
          image={block.image}
          caption={block.caption}
          className="cx-afig"
          sizes="(max-width: 860px) 100vw, (max-width: 1560px) 95vw, 1200px"
        />
      ) : (
        <figure className="cx-figure">
          <ContentImage image={block.image} />
          {block.caption ? (
            <figcaption>
              <Inlines items={block.caption} />
            </figcaption>
          ) : null}
        </figure>
      );
    case "quote":
      return (
        <blockquote>
          <Inlines items={block.content} />
        </blockquote>
      );
    case "media":
      // Only produced by the editorial parse (blog articles).
      return variant === "article" ? (
        <MediaPair block={block} />
      ) : (
        <>
          {[
            ...block.lead,
            {
              type: "image" as const,
              image: block.image,
              caption: block.caption,
            },
            ...block.content,
          ].map((c, i) => (
            <Block key={i} block={c} />
          ))}
        </>
      );
    case "table":
      return <TableBlock block={block} />;
    case "steps":
      return <Steps items={block.items} />;
    case "cards":
      return <Cards items={block.items} />;
  }
}

/** Feature cards in the homepage's industry-card vocabulary. */
export function Cards({ items }: { items: CardItem[] }) {
  return (
    <ul className="cx-cards">
      {items.map((c, i) => (
        <li className="cx-card" key={i}>
          {c.image ? (
            <span className="cx-card-icon">
              <Image
                src={c.image.url}
                alt={c.image.alt}
                width={48}
                height={48}
                sizes="48px"
              />
            </span>
          ) : null}
          {c.title ? <h3>{c.title}</h3> : null}
          {c.body.length ? (
            <p>
              <Inlines items={c.body} />
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export function Steps({
  items,
}: {
  items: { title: string; body: ContentBlock[] }[];
}) {
  return (
    <ol className="cx-steps">
      {items.map((s, i) => (
        <li className="cx-step" key={i}>
          <div className="cx-step-n" aria-hidden="true">
            {String(i + 1).padStart(2, "0")}
          </div>
          <div>
            <h3>{s.title}</h3>
            <Blocks blocks={s.body} />
          </div>
        </li>
      ))}
    </ol>
  );
}
