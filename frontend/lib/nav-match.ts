/**
 * Which header nav item marks the current page (aria-current="page").
 * Pure functions, no React, so the rules are unit-tested in
 * nav-match.test.ts; components/layout/nav-active.ts feeds them the
 * pathname from usePathname().
 */

export interface NavMatch {
  /** Canonical URLs of the published service pages (some live at the root). */
  servicePaths: string[];
  /** The services overview's canonical URL, which /services/ also shows. */
  servicesOverviewPath: string;
  /** The WordPress blog index, e.g. /my-digital-savvy-blog/. */
  blogIndexPath: string;
}

const withSlash = (p: string) => (p.endsWith("/") ? p : `${p}/`);

/**
 * The pathname as the nav compares it: always ending in "/", and the
 * homepage always "/".
 *
 * When Vercel regenerates the homepage in the background (ISR), the render
 * runs under the route's internal name "/index", so usePathname() returns
 * "/index" and the cached HTML would lose Home's marker. The browser later
 * reads the real "/", but React does not patch attributes during
 * hydration, so the server HTML has to be right. "/index/" is itself served
 * as the homepage, and no page uses the slug "index". Only that exact path
 * is mapped; "/index-x/" or "/blog/index/" are left alone.
 */
export function navPathname(pathname: string | null | undefined): string {
  const p = withSlash(pathname || "/");
  return p === "/index/" ? "/" : p;
}

/**
 * Services owns /services/*, the services overview's canonical URL and
 * every service page wherever it lives; Blog owns the blog index and its
 * archives; everything else matches by path prefix.
 */
export function isActiveNavHref(
  pathname: string | null | undefined,
  href: string,
  match: NavMatch
): boolean {
  const path = navPathname(pathname);
  const h = withSlash(href);
  if (h === "/") return path === "/";
  if (h === "/services/")
    return (
      path.startsWith("/services/") ||
      path === withSlash(match.servicesOverviewPath) ||
      match.servicePaths.includes(path)
    );
  if (h === "/blog/")
    return (
      path.startsWith("/blog/") ||
      path.startsWith(withSlash(match.blogIndexPath)) ||
      /^\/(category|tag|author)\//.test(path)
    );
  return path.startsWith(h);
}
