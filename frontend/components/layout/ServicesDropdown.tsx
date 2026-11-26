"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import type { Service } from "@/types/home";
import { accentStyle } from "@/components/ui/accent";
import { NAV_DRAWER_MAX_WIDTH } from "./nav-active";

/** How the open panel was opened: by a mouse resting on the item, or by an explicit click / tap / key. */
type OpenMode = "hover" | "click";

/** A quick pass across the nav doesn't flash the panel open. */
const OPEN_DELAY = 70;
/** Grace period for the pointer to travel from "Services" into the panel. */
const CLOSE_DELAY = 200;
const MENU_ID = "servicesMenu";

const withSlash = (p: string) => (p.endsWith("/") ? p : `${p}/`);

/**
 * "Services" in the desktop nav: the word is a link to /services/, the
 * chevron beside it opens a compact dropdown of the nine service pages
 * directly below the header bar.
 *
 * - Mouse: opens on hover (short delay, grace period on the way out).
 * - Click / tap on the chevron: opens and stays open until a click
 *   outside, Escape, a service is chosen, or the page changes. A click
 *   while hover-opened pins it open instead of closing it.
 * - Keyboard: Enter / Space on the chevron toggles; Arrow Down / Up opens
 *   and moves into the list; arrows, Home and End move between services;
 *   Escape closes and returns focus to the chevron; tabbing out closes.
 *
 * Disclosure pattern (button + list of links), not an ARIA menu: these
 * are ordinary navigation links. Up to NAV_DRAWER_MAX_WIDTH (1024px) the
 * drawer replaces the nav.
 */
export function ServicesDropdown({
  link,
  label,
  services,
  servicesHref,
}: {
  /** The "Services" page link, rendered by the parent with its active state. */
  link: ReactNode;
  label: string;
  services: Service[];
  servicesHref: string;
}) {
  const [mode, setMode] = useState<OpenMode | null>(null);
  const open = mode !== null;
  const itemRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const timer = useRef<number | null>(null);
  const pendingFocus = useRef<"first" | "last" | null>(null);
  const pathname = withSlash(usePathname() || "/");

  // Any navigation (a service, the Services link, browser back) closes it.
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setMode(null);
  }

  const cancel = useCallback(() => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);
  const later = (fn: () => void, ms: number) => {
    cancel();
    timer.current = window.setTimeout(() => {
      timer.current = null;
      fn();
    }, ms);
  };
  useEffect(() => cancel, [cancel]);

  /** The panel starts at the header bar's bottom edge, not partway down the bar. */
  const place = useCallback(() => {
    const item = itemRef.current;
    const header = item?.closest("header");
    if (!item || !header) return;
    const gap =
      header.getBoundingClientRect().bottom -
      item.getBoundingClientRect().bottom;
    item.style.setProperty("--dd-offset", `${Math.max(0, Math.round(gap))}px`);
  }, []);

  const show = (how: OpenMode) => {
    cancel();
    place();
    setMode(how);
  };
  const close = useCallback(
    (restoreFocus: boolean) => {
      cancel();
      setMode(null);
      if (restoreFocus) buttonRef.current?.focus();
    },
    [cancel]
  );

  const links = useCallback(
    () =>
      Array.from(
        listRef.current?.querySelectorAll<HTMLAnchorElement>("a") ?? []
      ),
    []
  );
  /** Focus the nth service link; negative counts from the end, wrapping both ways. */
  const focusLink = useCallback(
    (index: number) => {
      const all = links();
      if (!all.length) return;
      all[(index + all.length) % all.length].focus();
    },
    [links]
  );

  // Arrow Down / Up on the chevron: move into the list once it is visible.
  useEffect(() => {
    if (!open || !pendingFocus.current) return;
    const which = pendingFocus.current;
    pendingFocus.current = null;
    focusLink(which === "first" ? 0 : -1);
  }, [open, focusLink]);

  // While open: click / tap outside, Escape, and resizing down to the drawer close it.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!itemRef.current?.contains(e.target as Node)) close(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // Focus goes back to the chevron only if it was inside the dropdown;
      // a mouse-opened panel never pulls focus from elsewhere.
      close(Boolean(itemRef.current?.contains(document.activeElement)));
    };
    const onResize = () => {
      if (window.innerWidth <= NAV_DRAWER_MAX_WIDTH) close(false);
      else place();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open, close, place]);

  return (
    <div
      ref={itemRef}
      className="nav-item nav-item--split nav-item--dropdown"
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return; // touch taps use the chevron
        cancel();
        if (!open)
          later(() => {
            place();
            setMode((m) => m ?? "hover");
          }, OPEN_DELAY);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        cancel();
        if (mode === "hover")
          later(() => setMode((m) => (m === "hover" ? null : m)), CLOSE_DELAY);
      }}
      onBlur={(e) => {
        // Tabbing past the last service (or back before the link) closes it.
        const next = e.relatedTarget as Node | null;
        if (open && next && !itemRef.current?.contains(next)) close(false);
      }}
    >
      {link}
      <button
        ref={buttonRef}
        type="button"
        className="nav-caret"
        id="servicesMenuButton"
        aria-expanded={open ? "true" : "false"}
        aria-controls={MENU_ID}
        aria-label={`${label} menu`}
        onClick={() => {
          if (mode === null) show("click");
          else if (mode === "hover") setMode("click");
          else close(false);
        }}
        onKeyDown={(e) => {
          if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
          e.preventDefault();
          const which = e.key === "ArrowDown" ? "first" : "last";
          if (open) {
            setMode("click");
            focusLink(which === "first" ? 0 : -1);
          } else {
            pendingFocus.current = which;
            show("click");
          }
        }}
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M6 9l6 6 6-6"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <div
        className="nav-dd"
        id={MENU_ID}
        data-open={open ? "" : undefined}
        inert={!open}
      >
        <div className="nav-dd-card">
          <ul
            ref={listRef}
            className="nav-dd-list"
            aria-label={label}
            onKeyDown={(e) => {
              const all = links();
              const at = all.indexOf(
                document.activeElement as HTMLAnchorElement
              );
              const to =
                e.key === "ArrowDown"
                  ? at + 1
                  : e.key === "ArrowUp"
                    ? at - 1
                    : e.key === "Home"
                      ? 0
                      : e.key === "End"
                        ? -1
                        : null;
              if (to === null) return;
              e.preventDefault();
              focusLink(to);
            }}
          >
            {services.map((s) => {
              const href = s.pageHref ?? servicesHref;
              return (
                <li key={s.slug}>
                  <NextLink
                    href={href}
                    className="nav-dd-link"
                    style={accentStyle(s.menuColor)}
                    aria-current={
                      s.pageHref && withSlash(s.pageHref) === pathname
                        ? "page"
                        : undefined
                    }
                    onClick={() => close(false)}
                  >
                    <span className="nav-dd-name">{s.name}</span>
                    <span className="nav-dd-arrow" aria-hidden="true">
                      →
                    </span>
                  </NextLink>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
