import Link from "next/link";
import type { ContentBlock, ImageAsset, PostModel } from "@/types/content";
import { getHomeContent } from "@/lib/content/home";
import { absoluteUrl } from "@/lib/site";
import { buildArticleSchema, buildBreadcrumbSchema } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { AuditCTA } from "@/components/sections/AuditCTA";
import { blocksToText } from "@/lib/content/text";
import { Blocks, ContentImage } from "../Blocks";
import { Breadcrumbs, Faqs, formatDate } from "../PageParts";

/** A WordPress media file, ignoring the resized-copy suffixes WordPress adds. */
const fileKey = (url: string) =>
  (url.split("?")[0].split("/").pop() ?? "")
    .replace(/-\d+x\d+(?=\.\w+$)/, "")
    .replace(/-scaled(?=\.\w+$)/, "")
    .toLowerCase();

/**
 * The featured image already leads the article (in the header), so the
 * same file placed again inside the body isn't shown a second time. If it
 * sat in an image/text pair, the pair's text stays where it was.
 */
function withoutFeatured(
  body: ContentBlock[],
  featured: ImageAsset | null | undefined
): ContentBlock[] {
  if (!featured) return body;
  const key = fileKey(featured.url);
  return body.flatMap((b): ContentBlock[] =>
    b.type === "image" && fileKey(b.image.url) === key
      ? []
      : b.type === "media" && fileKey(b.image.url) === key
        ? [...b.lead, ...b.content]
        : [b]
  );
}

export async function PostView({
  model,
  blogPath,
}: {
  model: PostModel;
  blogPath: string;
}) {
  const home = await getHomeContent();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Blog", path: blogPath },
    { name: model.title, path: model.path },
  ];
  const category =
    model.categories.find((c) => c.slug !== "blog") ?? model.categories[0];

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema(
          crumbs.map((c) => ({ name: c.name, url: absoluteUrl(c.path) }))
        )}
      />
      <JsonLd
        data={buildArticleSchema({
          title: model.title,
          description: model.seo?.description || model.excerpt,
          url: absoluteUrl(model.path),
          datePublished: model.date,
          dateModified: model.modified ?? undefined,
          authorName: model.author ?? undefined,
          imageUrl: model.image?.url,
        })}
      />
      {model.faqs?.length ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: model.faqs.map((f) => ({
              "@type": "Question",
              name: f.question,
              acceptedAnswer: {
                "@type": "Answer",
                text: blocksToText(f.answer),
              },
            })),
          }}
        />
      ) : null}
      <main className="cx-blog cx-blog-post">
        <article>
          <div className="cx-hero wrap cx-post-hero">
            <Breadcrumbs items={crumbs} />
            <div className="eyebrow">
              <span className="pip" aria-hidden="true"></span>
              <span className="label">
                {category ? (
                  <>
                    <Link href={category.path} className="cx-post-cat-link">
                      {category.name}
                    </Link>
                    <span className="cx-post-meta-sep" aria-hidden="true">
                      {" "}
                      ·{" "}
                    </span>
                  </>
                ) : null}
                <time dateTime={model.date}>{formatDate(model.date)}</time>
                {model.author ? (
                  <>
                    <span className="cx-post-meta-sep" aria-hidden="true">
                      {" "}
                      ·{" "}
                    </span>
                    <span>By {model.author}</span>
                  </>
                ) : null}
              </span>
            </div>
            <h1 className="display cx-post-title">{model.title}</h1>
            {model.image ? (() => {
              const heroImage = {
                ...model.image,
                alt: model.image.alt?.trim() || model.title,
              };
              const imgW = heroImage.width;
              const imgH = heroImage.height;
              const maxW = imgW ? Math.min(imgW, 1000) : 1000;
              return (
                <div
                  className="cx-hero-image cx-post-hero-image"
                  style={
                    imgW && imgH
                      ? ({
                          "--hero-img-w": `${imgW}px`,
                          "--hero-img-r": `${(imgW / imgH).toFixed(4)}`,
                        } as React.CSSProperties)
                      : undefined
                  }
                >
                  <ContentImage
                    image={heroImage}
                    sizes={`(max-width: ${maxW}px) 100vw, ${maxW}px`}
                    priority
                  />
                </div>
              );
            })() : null}
          </div>
          <div className="wrap cx-section cx-post-body">
            <Blocks
              blocks={withoutFeatured(model.body, model.image)}
              variant="article"
            />
            {model.faqs?.length ? (
              <div className="cx-post-faqs">
                <Faqs faqs={model.faqs} />
              </div>
            ) : null}
            {model.tags.length ? (
              <div className="cx-terms">
                {model.tags.map((t) => (
                  <Link key={t.id} href={t.path}>
                    {t.name}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        </article>
        <AuditCTA
          audit={{
            ...home.audit,
            cta: { ...home.audit.cta, href: "/contact/#contact" },
          }}
        />
      </main>
    </>
  );
}
