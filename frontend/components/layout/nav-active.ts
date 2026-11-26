"use client";

import { usePathname } from "next/navigation";

export interface NavMatch {
  /** Canonical URLs of the published service pages (some live at the root). */
  servicePaths: string[];
  /** The services overview's canonical URL, which /services/ also shows. */
  servicesOverviewPath: string;
  /** The WordPress blog index, e.g. /my-digital-savvy-blog/. */
  blogIndexPath: string;
}

/**
 * Up to this viewport width the burger + drawer replace the centred nav
 * (the CSS side is in 33-site-nav.css: "HEADER NAV BREAKPOINT").
 */
export const NAV_DRAWER_MAX_WIDTH = 1024;

const withSlash = (p: string) => (p.endsWith("/") ? p : `${p}/`);

/**
 * Which primary nav item owns the current URL. Services owns /services/*,
 * the services overview's canonical URL and every service page wherever it
 * lives; Blog owns the blog index and its archives; everything else matches
 * by path prefix.
 */
export function useActiveHref(match: NavMatch) {
  const pathname = withSlash(usePathname() || "/");
  return (href: string): boolean => {
    const h = withSlash(href);
    if (h === "/") return pathname === "/";
    if (h === "/services/")
      return (
        pathname.startsWith("/services/") ||
        pathname === withSlash(match.servicesOverviewPath) ||
        match.servicePaths.includes(pathname)
      );
    if (h === "/blog/")
      return (
        pathname.startsWith("/blog/") ||
        pathname.startsWith(withSlash(match.blogIndexPath)) ||
        /^\/(category|tag|author)\//.test(pathname)
      );
    return pathname.startsWith(h);
  };
}
