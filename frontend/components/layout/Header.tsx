import Link from "next/link";
import type { NavContent, Service } from "@/types/home";
import { SERVICE_OVERVIEW_PATH } from "@/content/services-overview";
import { AnimatedLogo } from "@/components/interactions/AnimatedLogo";
import { MobileNav } from "./MobileNav";
import { NavLinks } from "./NavLinks";
import type { NavMatch } from "./nav-active";

/**
 * Site chrome, server-rendered. Mirrors the reference <header> child order
 * (logo, nav, CTA, burger, drawer) because the CSS grid and absolute
 * positioning depend on it. Only the menus hydrate.
 *
 * Navigation follows the legacy site (my-digital-savvy-v2.html): same six
 * items, type treatment and mobile drawer, but every item now opens its
 * own page instead of scrolling to a homepage section, and the services
 * chevron opens a compact dropdown (ServicesDropdown) in place of the old
 * full-screen takeover.
 */
export function Header({
  nav,
  services,
  servicesHref,
  blogIndexPath,
}: {
  nav: NavContent;
  services: Service[];
  servicesHref: string;
  blogIndexPath: string;
}) {
  const match: NavMatch = {
    servicePaths: services.flatMap((s) => (s.pageHref ? [s.pageHref] : [])),
    servicesOverviewPath: SERVICE_OVERVIEW_PATH,
    blogIndexPath,
  };
  return (
    <header>
      <Link
        href={nav.homeHref}
        className="site-logo"
        aria-label="My Digital Savvy, home"
      >
        <AnimatedLogo
          canvasClassName="site-logo-canvas"
          videoId="siteLogoVideo"
          canvasId="siteLogoCanvas"
        />
      </Link>

      <nav className="nav" id="nav" aria-label="Main navigation">
        <NavLinks
          nav={nav}
          match={match}
          services={services}
          servicesHref={servicesHref}
        />
      </nav>

      {/* "#contact" ending: ConsultPopup opens the Book a Free Audit popup */}
      <a href={nav.cta.href} className="btn solid nav-cta">
        {nav.cta.label}
      </a>

      <MobileNav
        nav={nav}
        services={services}
        servicesHref={servicesHref}
        match={match}
      />
    </header>
  );
}
