"use client";

import { usePathname } from "next/navigation";
import { isActiveNavHref, navPathname, type NavMatch } from "@/lib/nav-match";

export type { NavMatch };

/**
 * Up to this viewport width the burger + drawer replace the centred nav
 * (the CSS side is in 33-site-nav.css: "HEADER NAV BREAKPOINT").
 */
export const NAV_DRAWER_MAX_WIDTH = 1024;

/**
 * The current pathname as the nav compares it: trailing slash, and the
 * homepage always "/" (see navPathname in lib/nav-match.ts).
 */
export function useNavPathname(): string {
  return navPathname(usePathname());
}

/**
 * Which primary nav item owns the current URL. Services owns /services/*,
 * the services overview's canonical URL and every service page wherever it
 * lives; Blog owns the blog index and its archives; everything else matches
 * by path prefix. The rules live in lib/nav-match.ts.
 */
export function useActiveHref(match: NavMatch) {
  const pathname = useNavPathname();
  return (href: string): boolean => isActiveNavHref(pathname, href, match);
}
