"use client";

import Link from "next/link";
import type { NavContent, Service } from "@/types/home";
import { ServicesDropdown } from "./ServicesDropdown";
import { useActiveHref, type NavMatch } from "./nav-active";

/**
 * The desktop link row, in the legacy site's order and type treatment
 * (uppercase 13px, cyan underline on hover). Every item is a real page.
 * Services is a split control: the word opens /services/, the chevron
 * beside it opens a compact dropdown of the nine service pages.
 * The current section keeps its underline (aria-current="page").
 */
export function NavLinks({
  nav,
  match,
  services,
  servicesHref,
}: {
  nav: NavContent;
  match: NavMatch;
  services: Service[];
  servicesHref: string;
}) {
  const isActive = useActiveHref(match);
  const link = (l: { label: string; href: string }) => (
    <Link href={l.href} aria-current={isActive(l.href) ? "page" : undefined}>
      {l.label}
    </Link>
  );
  return (
    <div className="nav-links">
      {link(nav.links.home)}
      <ServicesDropdown
        link={link(nav.links.services)}
        label={nav.links.services.label}
        services={services}
        servicesHref={servicesHref}
      />
      {link(nav.links.about)}
      {link(nav.links.blog)}
      {link(nav.links.careers)}
      {link(nav.links.contact)}
    </div>
  );
}
