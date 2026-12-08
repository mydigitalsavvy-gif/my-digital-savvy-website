/**
 * Regression tests for the header's current-page marker (nav-match.ts).
 *
 *   pnpm test
 *
 * The bug: when Vercel regenerated the homepage in the background (ISR),
 * the render ran under the route's internal name "/index", so Home lost
 * aria-current="page" (its underline) in the desktop nav and the mobile
 * drawer until the next deployment.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { homeContent } from "@/content/home";
import { SERVICE_OVERVIEW_PATH } from "@/content/services-overview";
import { isActiveNavHref, navPathname, type NavMatch } from "./nav-match";

const links = homeContent.nav.links;
const NAV = [
  links.home,
  links.services,
  links.about,
  links.blog,
  links.careers,
  links.contact,
];
const SERVICE_PATHS = homeContent.services.items.flatMap((s) =>
  s.pageHref ? [s.pageHref] : []
);

/** Built the way components/layout/Header.tsx builds it. */
const MATCH: NavMatch = {
  servicePaths: SERVICE_PATHS,
  servicesOverviewPath: SERVICE_OVERVIEW_PATH,
  blogIndexPath: homeContent.blog.cta.href,
};
/** Same, with a WordPress blog index outside /blog/. */
const MATCH_WP_BLOG: NavMatch = {
  ...MATCH,
  blogIndexPath: "/my-digital-savvy-blog/",
};

/** Labels of the nav items marked current for a pathname. */
const current = (pathname: string, match = MATCH) =>
  NAV.filter((l) => isActiveNavHref(pathname, l.href, match)).map(
    (l) => l.label
  );

/** The matching rule as it was before the fix (b635126), for comparison. */
function previousRule(pathname: string, href: string, match: NavMatch) {
  const withSlash = (p: string) => (p.endsWith("/") ? p : `${p}/`);
  const path = withSlash(pathname || "/");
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

describe("navPathname", () => {
  it("maps the homepage's internal ISR name to /", () => {
    assert.equal(navPathname("/index"), "/");
    assert.equal(navPathname("/index/"), "/");
  });

  it("returns / for the homepage and an empty pathname", () => {
    assert.equal(navPathname("/"), "/");
    assert.equal(navPathname(""), "/");
    assert.equal(navPathname(null), "/");
    assert.equal(navPathname(undefined), "/");
  });

  it("adds the trailing slash and changes nothing else", () => {
    assert.equal(navPathname("/about"), "/about/");
    assert.equal(navPathname("/about/"), "/about/");
    assert.equal(
      navPathname("/seo-agency-in-nagpur"),
      "/seo-agency-in-nagpur/"
    );
    assert.equal(navPathname("/blog/page/2"), "/blog/page/2/");
  });

  it("leaves paths that only contain 'index' alone", () => {
    for (const p of [
      "/index-page/",
      "/indexing/",
      "/blog/index/",
      "/services/index/",
      "/index/extra/",
      "/category/index/",
    ])
      assert.equal(navPathname(p), p);
  });
});

describe("header nav: current page marker", () => {
  it("marks Home on the homepage, including Vercel's background re-render (/index)", () => {
    for (const p of ["/", "/index", "/index/"])
      assert.deepEqual(current(p), ["Home"], p);
  });

  it("marks exactly one owner on every primary page", () => {
    const cases: [string, string[]][] = [
      ["/services/", ["Services"]],
      [SERVICE_OVERVIEW_PATH, ["Services"]],
      ["/about/", ["About Us"]],
      ["/blog/", ["Blog"]],
      ["/blog/page/2/", ["Blog"]],
      ["/category/seo/", ["Blog"]],
      ["/tag/seo/", ["Blog"]],
      ["/author/admin/", ["Blog"]],
      ["/careers/", ["Careers"]],
      ["/contact/", ["Contact Us"]],
      ["/index-page/", []],
      ["/blog/index/", ["Blog"]],
      ["/nargis/", []],
      ["/privacy-policy/", []],
    ];
    for (const [p, want] of cases) assert.deepEqual(current(p), want, p);
  });

  it("marks Services on every service page, wherever it lives", () => {
    assert.ok(SERVICE_PATHS.length > 0);
    for (const p of SERVICE_PATHS)
      assert.deepEqual(current(p), ["Services"], p);
  });

  it("marks Blog on a WordPress blog index outside /blog/", () => {
    assert.deepEqual(current("/my-digital-savvy-blog/", MATCH_WP_BLOG), [
      "Blog",
    ]);
    assert.deepEqual(current("/my-digital-savvy-blog/page/2/", MATCH_WP_BLOG), [
      "Blog",
    ]);
  });

  it("gives the same answer as before the fix on every other route", () => {
    const routes = [
      "/",
      "/services/",
      SERVICE_OVERVIEW_PATH,
      ...SERVICE_PATHS,
      ...SERVICE_PATHS.map((p) => p.slice(0, -1)),
      "/about",
      "/about/",
      "/blog/",
      "/blog/some-post/",
      "/my-digital-savvy-blog/",
      "/category/seo/",
      "/tag/seo/",
      "/author/admin/",
      "/careers/",
      "/careers/apply/",
      "/contact/",
      "/case-studies/",
      "/industries/",
      "/nargis/",
      "/index-page/",
      "/blog/index/",
      "/services/index/",
    ];
    for (const match of [MATCH, MATCH_WP_BLOG])
      for (const p of routes)
        for (const l of NAV)
          assert.equal(
            isActiveNavHref(p, l.href, match),
            previousRule(p, l.href, match),
            `${p} ${l.label}`
          );
  });
});
