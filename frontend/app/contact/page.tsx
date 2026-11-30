import type { Metadata } from "next";
import Link from "next/link";
import { getHomeContent } from "@/lib/content/home";
import { absoluteUrl } from "@/lib/site";
import {
  ORGANIZATION_FACTS,
  buildBreadcrumbSchema,
  buildLocalBusinessSchema,
} from "@/lib/seo/schema";
import { CAREERS_CONTACT, careersMailtoHref } from "@/lib/careers/contact";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/content/PageParts";
import { EnquiryForm } from "@/components/contact/EnquiryForm";
import { Lines } from "@/components/ui/rich-text";

const DESCRIPTION =
  "Contact My Digital Savvy in Nagpur: WhatsApp or call +91 81491 05083, email contact@mydigitalsavvy.com, or visit our Ganeshpeth and Sadar offices.";

export const metadata: Metadata = {
  title: "Contact Us",
  description: DESCRIPTION,
  alternates: { canonical: "/contact/" },
  openGraph: {
    title: "Contact My Digital Savvy",
    description: DESCRIPTION,
    url: absoluteUrl("/contact/"),
  },
};

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Contact Us", path: "/contact/" },
];

/** "+91-8149105083" → "tel:+918149105083" */
const telHref = `tel:${ORGANIZATION_FACTS.telephone.replace(/[^\d+]/g, "")}`;

/**
 * Contact page. Business enquiries only: the details below are the same
 * verified ones the footer and LocalBusiness schema use, and the form
 * reuses the site's existing WhatsApp enquiry hand-off. Job applications
 * and partnerships have their own pages under /careers/.
 */
export default async function ContactPage() {
  const c = await getHomeContent();
  const { contact } = c;

  return (
    <>
      <JsonLd data={buildLocalBusinessSchema()} />
      <JsonLd
        data={buildBreadcrumbSchema(
          crumbs.map((cr) => ({ name: cr.name, url: absoluteUrl(cr.path) }))
        )}
      />
      <main className="co">
        <section className="cx-hero wrap co-hero">
          <Breadcrumbs items={crumbs} />
          <div className="eyebrow">
            <span className="pip" aria-hidden="true"></span>
            <span className="label">Contact Us</span>
          </div>
          <h1 className="display">Contact My Digital Savvy</h1>
          <p className="hero-sub">
            Tell us what&apos;s working, what isn&apos;t and where you want the
            business to go. Message us on WhatsApp, call, email or visit one of
            our two Nagpur offices. Or book a free audit and we&apos;ll start by
            reviewing what you already have.
          </p>
          <div className="btns">
            <a href="#contact" className="btn solid">
              Book a free audit
            </a>
            <a
              href={`https://wa.me/${contact.whatsappNumber}`}
              target="_blank"
              rel="noopener"
              className="btn ghost"
            >
              Chat on WhatsApp
            </a>
          </div>
        </section>

        <section className="wrap cx-section" aria-labelledby="co-ways">
          <h2 id="co-ways" className="sr-only">
            Ways to reach us
          </h2>
          <ul className="co-ways">
            <li>
              <span className="label">WhatsApp</span>
              <a
                href={`https://wa.me/${contact.whatsappNumber}`}
                target="_blank"
                rel="noopener"
              >
                {contact.whatsappDisplay}
              </a>
              <p>The quickest way to reach the team.</p>
            </li>
            <li>
              <span className="label">Call</span>
              <a href={telHref}>{contact.whatsappDisplay}</a>
              <p>Same number, for a conversation.</p>
            </li>
            <li>
              <span className="label">Email</span>
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
              <p>For briefs, documents and longer questions.</p>
            </li>
            <li>
              <span className="label">Google Business Profile</span>
              <a
                href={contact.googleBusinessUrl}
                target="_blank"
                rel="noopener"
              >
                Find us on Google Maps <span aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <p>Directions, opening details and reviews.</p>
            </li>
          </ul>
        </section>

        <section
          className="wrap cx-section co-enquiry"
          id="contact"
          aria-labelledby="co-form"
        >
          <div className="co-enquiry-grid">
            <div className="co-enquiry-intro">
              <span className="label">Business enquiry</span>
              <h2 id="co-form" className="display">
                Tell us what you need<span className="crimson">.</span>
              </h2>
              <p>
                Pick the services you&apos;re interested in and add a little
                context. We&apos;ll reply on WhatsApp to set up a free audit
                call.
              </p>
              <div className="co-offices">
                {contact.offices.map((o) => (
                  <div key={o.label}>
                    <span className="label">{o.label}</span>
                    <a
                      href={contact.googleBusinessUrl}
                      target="_blank"
                      rel="noopener"
                      aria-label={`${o.label}: view on Google Maps (opens in a new tab)`}
                    >
                      <Lines lines={o.lines} />
                    </a>
                  </div>
                ))}
              </div>
            </div>
            <EnquiryForm
              needs={c.popup.needs}
              whatsappNumber={contact.whatsappNumber}
              email={contact.email}
            />
          </div>
        </section>

        <section className="wrap cx-section" aria-labelledby="co-other">
          <div className="head">
            <h2 id="co-other">Not a business enquiry?</h2>
            <span className="label">Careers and partnerships</span>
          </div>
          <ul className="co-other">
            <li>
              <h3>Join the team</h3>
              <p>
                See open roles and apply through our Careers page, or write to{" "}
                <a href={careersMailtoHref()}>{CAREERS_CONTACT.email}</a>.
              </p>
              <Link href="/careers/" className="btn ghost">
                View careers
              </Link>
            </li>
            <li>
              <h3>Partner with us</h3>
              <p>
                Agencies and freelancers interested in white-label or
                partnership work have a separate enquiry form.
              </p>
              <Link href="/careers/partnership/" className="btn ghost">
                Partnership enquiry
              </Link>
            </li>
          </ul>
        </section>
      </main>
    </>
  );
}
