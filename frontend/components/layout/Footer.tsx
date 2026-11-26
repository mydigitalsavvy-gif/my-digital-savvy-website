import Link from "next/link";
import type {
  ContactContent,
  FooterContent,
  NavContent,
  Service,
} from "@/types/home";
import { AnimatedLogo } from "@/components/interactions/AnimatedLogo";
import { Lines } from "@/components/ui/rich-text";
import { CAREERS_CONTACT, careersMailtoHref } from "@/lib/careers/contact";

/**
 * Site footer: brand, every service page, every main page, and the same
 * verified contact details the Contact page shows (one source: home
 * content + lib/careers/contact.ts), so nothing here can drift out of date.
 */
export function Footer({
  footer,
  contact,
  nav,
  services,
  servicesHref,
}: {
  footer: FooterContent;
  contact: ContactContent;
  nav: NavContent;
  services: Service[];
  servicesHref: string;
}) {
  const pages = [
    nav.links.home,
    nav.links.services,
    nav.links.about,
    nav.links.blog,
    nav.links.careers,
    nav.links.contact,
  ];
  return (
    <footer className="wrap site-footer">
      <div className="sf-grid">
        <div className="sf-brand">
          <Link
            href="/"
            aria-label="My Digital Savvy, home"
            className="sf-logo"
          >
            <AnimatedLogo
              canvasClassName="footer-logo-canvas"
              videoId="footerLogoVideo"
              canvasId="footerLogoCanvas"
              onDark
            />
          </Link>
          <p>{footer.blurb}</p>
          <a href={nav.cta.href} className="btn solid">
            {nav.cta.label}
          </a>
        </div>

        <nav className="sf-col" aria-labelledby="sf-services">
          <h2 className="label" id="sf-services">
            Services
          </h2>
          <ul>
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={s.pageHref ?? servicesHref}>{s.name}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="sf-col" aria-labelledby="sf-company">
          <h2 className="label" id="sf-company">
            Company
          </h2>
          <ul>
            {pages.map((p) => (
              <li key={p.href}>
                <Link href={p.href}>{p.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sf-col sf-contact">
          <h2 className="label">Contact</h2>
          <ul>
            <li>
              <span className="sf-k">Call or WhatsApp</span>
              <a
                href={`https://wa.me/${contact.whatsappNumber}`}
                target="_blank"
                rel="noopener"
              >
                {contact.whatsappDisplay}
              </a>
            </li>
            <li>
              <span className="sf-k">Email</span>
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
            </li>
            <li>
              <span className="sf-k">Careers</span>
              <a href={careersMailtoHref()}>{CAREERS_CONTACT.email}</a>
            </li>
            {contact.offices.map((o) => (
              <li key={o.label}>
                <span className="sf-k">{o.label}</span>
                <a
                  href={contact.googleBusinessUrl}
                  target="_blank"
                  rel="noopener"
                  aria-label={`${o.label}: ${o.lines.join(" ")} (view on Google Maps, opens in a new tab)`}
                >
                  <Lines lines={o.lines} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="sf-bottom">
        <span className="label">{footer.copyright}</span>
        <div className="footer-social">
          {footer.social.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener"
              className="label"
            >
              {s.label}
            </a>
          ))}
        </div>
        <span className="label">{footer.tagline}</span>
      </div>
    </footer>
  );
}
