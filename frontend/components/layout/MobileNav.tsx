"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import type { Link, NavContent, Service } from "@/types/home";
import {
  NAV_DRAWER_MAX_WIDTH,
  useActiveHref,
  type NavMatch,
} from "./nav-active";

/**
 * Hamburger + full-screen drawer + Services accordion. Renders the burger
 * and the drawer as two siblings so they occupy the same slots in the
 * header grid as the reference markup.
 *
 * The drawer carries its own close button, pinned to the top corner of
 * the screen: the burger lives in the in-flow header, so once the page is
 * scrolled it isn't on screen to close the drawer it opened. Focus moves
 * to that button on open and back to the burger on close.
 */
export function MobileNav({
  nav,
  services,
  servicesHref,
  match,
}: {
  nav: NavContent;
  services: Service[];
  servicesHref: string;
  match: NavMatch;
}) {
  const [open, setOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const isActive = useActiveHref(match);
  const pathname = usePathname();
  const isExact = (href: string) =>
    (pathname.endsWith("/") ? pathname : `${pathname}/`) === href;

  const close = useCallback(() => {
    setOpen(false);
    document.documentElement.style.overflow = "";
  }, []);

  // the drawer's close button takes focus as it opens (it is no longer
  // inert by then); closing with it hands focus back to the burger
  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  const closeFromButton = () => {
    close();
    burgerRef.current?.focus();
  };

  const toggle = () => {
    if (open) {
      close();
    } else {
      setOpen(true);
      document.documentElement.style.overflow = "hidden";
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        close();
        burgerRef.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth > NAV_DRAWER_MAX_WIDTH && open) close();
    };
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open, close]);

  const item = (link: Link) => (
    <NextLink
      href={link.href}
      onClick={close}
      aria-current={isActive(link.href) ? "page" : undefined}
    >
      {link.label}
    </NextLink>
  );

  return (
    <>
      <button
        ref={burgerRef}
        className="nav-burger"
        id="navBurger"
        type="button"
        aria-label="Open menu"
        aria-expanded={open ? "true" : "false"}
        aria-controls="mobileNav"
        onClick={toggle}
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      <div
        className={open ? "mobile-nav is-open" : "mobile-nav"}
        id="mobileNav"
        inert={!open}
      >
        <button
          ref={closeRef}
          className="mobile-nav-close"
          type="button"
          aria-label="Close menu"
          onClick={closeFromButton}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M6 6l12 12M18 6L6 18"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <div className="mobile-nav-links">
          {item(nav.links.home)}
          <div className="mobile-nav-group">
            {/* Split row, same as desktop: the word opens /services/, the
                chevron expands the list of all nine services. */}
            <div className="mobile-nav-split">
              {item(nav.links.services)}
              <button
                className="mobile-nav-toggle"
                id="mobileServicesToggle"
                type="button"
                aria-expanded={servicesOpen ? "true" : "false"}
                aria-controls="mobileServicesPanel"
                aria-label={
                  servicesOpen
                    ? "Hide the list of services"
                    : "Show the list of services"
                }
                onClick={() => setServicesOpen((v) => !v)}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M6 9l6 6 6-6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
            <div
              className={
                servicesOpen ? "mobile-nav-panel is-open" : "mobile-nav-panel"
              }
              id="mobileServicesPanel"
              inert={!servicesOpen}
            >
              {services.map((s) => (
                <NextLink
                  key={s.slug}
                  href={s.pageHref ?? servicesHref}
                  onClick={close}
                  aria-current={
                    s.pageHref && isExact(s.pageHref) ? "page" : undefined
                  }
                >
                  {s.name}
                </NextLink>
              ))}
              <NextLink
                href={servicesHref}
                onClick={close}
                className="mobile-nav-all"
              >
                View all services →
              </NextLink>
            </div>
          </div>
          {item(nav.links.about)}
          {item(nav.links.blog)}
          {item(nav.links.careers)}
          {item(nav.links.contact)}
        </div>
        <a
          href={nav.cta.href}
          className="btn solid mobile-nav-cta"
          onClick={close}
        >
          {nav.cta.label}
        </a>
      </div>
    </>
  );
}
