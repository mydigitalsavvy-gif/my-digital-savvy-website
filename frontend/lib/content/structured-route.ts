import "server-only";
import type { PathEntry, PathKind } from "@/types/content";
import { entriesOfKind, resolvePath } from "@/lib/wordpress";

/**
 * /services/<slug>/, /case-studies/<slug>/, /industries/<slug>/.
 *
 * - The item's public path IS this URL      → render it here.
 * - The item lives at a legacy root URL      → 301 there (one canonical URL).
 * - This URL is a previous path of something → 301 to its current path.
 * - Anything else                            → 404.
 */
export async function resolveStructured(
  prefix: "services" | "case-studies" | "industries",
  kind: PathKind,
  slug: string
): Promise<
  | { type: "entry"; entry: PathEntry }
  | { type: "redirect"; to: string }
  | { type: "not-found" }
> {
  const path = `/${prefix}/${slug}/`;
  const res = await resolvePath(path);
  if (res.type !== "not-found") {
    if (res.type === "entry" && res.entry.kind !== kind)
      return { type: "not-found" };
    return res;
  }
  // Same lookup the redirect map uses (app/api/redirect-map): the
  // WordPress slug, or for services the catalogue slug, so the clean
  // /services/video-editing/ URL reaches the page wherever it lives.
  const wanted = slug.toLowerCase();
  const candidates = await entriesOfKind(kind);
  const elsewhere =
    candidates.find((e) => e.slug === wanted) ??
    (prefix === "services"
      ? candidates.find((e) => e.catalogueSlug === wanted)
      : undefined);
  return elsewhere
    ? { type: "redirect", to: elsewhere.path }
    : { type: "not-found" };
}
