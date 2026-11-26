"use client";

import { useState, type FormEvent } from "react";
import { track } from "@/lib/analytics/track";
import {
  enquiryMailto,
  enquiryMessage,
  markEnquiryDone,
  whatsappUrl,
  type EnquiryFields,
} from "@/lib/enquiry";

/**
 * Contact page enquiry form. Uses the site's existing enquiry hand-off
 * (lib/enquiry.ts): the details open as a ready-to-send WhatsApp message
 * to the agency, with an email alternative. Nothing is stored. Separate
 * from the Careers application and partnership forms.
 */
export function EnquiryForm({
  needs,
  whatsappNumber,
  email,
}: {
  needs: string[];
  whatsappNumber: string;
  email: string;
}) {
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<{
    name?: string;
    phone?: string;
    email?: string;
  }>({});
  const [mailto, setMailto] = useState<string | null>(null);

  const read = (form: HTMLFormElement): EnquiryFields => {
    const d = new FormData(form);
    const s = (k: string) => String(d.get(k) ?? "").trim();
    return {
      name: s("name"),
      phone: s("phone"),
      email: s("email") || undefined,
      business: s("business") || undefined,
      needs: d.getAll("need").map(String),
      message: s("message") || undefined,
    };
  };

  const validate = (f: EnquiryFields) => {
    const next: { name?: string; phone?: string; email?: string } = {};
    if (!f.name) next.name = "Please add your name.";
    // 10 digits (Indian mobile) up to 15 (E.164 maximum, with country code)
    const digits = f.phone.replace(/\D/g, "").length;
    if (digits < 10 || digits > 15)
      next.phone = "Please add a phone or WhatsApp number we can reach.";
    // optional, but if given it has to be usable
    if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email))
      next.email = "That email address doesn't look right.";
    setErrors(next);
    // first invalid field, in form order (state above renders next tick)
    return (["name", "phone", "email"] as const).find((k) => next[k]) ?? null;
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = read(form);
    const firstInvalid = validate(f);
    if (firstInvalid) {
      setNote("");
      const field = form.elements.namedItem(firstInvalid);
      if (field instanceof HTMLElement) field.focus();
      return;
    }
    track("whatsapp_lead_handoff", {
      need: f.needs.join(", ") || "Not sure yet",
      source: "contact_page",
    });
    markEnquiryDone();
    window.open(
      whatsappUrl(whatsappNumber, enquiryMessage(f)),
      "_blank",
      "noopener"
    );
    setMailto(enquiryMailto(email, f));
    setNote(
      "WhatsApp is opening with your message ready to send. Prefer email? Use the link below."
    );
  };

  return (
    <form
      className="enq"
      noValidate
      onSubmit={onSubmit}
      aria-describedby="enq-help"
    >
      <p className="enq-help" id="enq-help">
        Fields marked * are required. Your message opens in WhatsApp, ready to
        send to our team.
      </p>
      <div className="enq-row">
        <label className="enq-field">
          <span>Your name *</span>
          <input
            type="text"
            name="name"
            autoComplete="name"
            maxLength={100}
            required
            aria-invalid={errors.name ? "true" : undefined}
            aria-describedby={errors.name ? "enq-name-err" : undefined}
          />
          {errors.name ? (
            <em className="enq-err" id="enq-name-err">
              {errors.name}
            </em>
          ) : null}
        </label>
        <label className="enq-field">
          <span>Phone or WhatsApp *</span>
          <input
            type="tel"
            name="phone"
            autoComplete="tel"
            inputMode="tel"
            maxLength={20}
            required
            aria-invalid={errors.phone ? "true" : undefined}
            aria-describedby={errors.phone ? "enq-phone-err" : undefined}
          />
          {errors.phone ? (
            <em className="enq-err" id="enq-phone-err">
              {errors.phone}
            </em>
          ) : null}
        </label>
      </div>
      <div className="enq-row">
        <label className="enq-field">
          <span>Email</span>
          <input
            type="email"
            name="email"
            autoComplete="email"
            maxLength={120}
            aria-invalid={errors.email ? "true" : undefined}
            aria-describedby={errors.email ? "enq-email-err" : undefined}
          />
          {errors.email ? (
            <em className="enq-err" id="enq-email-err">
              {errors.email}
            </em>
          ) : null}
        </label>
        <label className="enq-field">
          <span>Business name</span>
          <input
            type="text"
            name="business"
            autoComplete="organization"
            maxLength={120}
          />
        </label>
      </div>
      <fieldset className="enq-field enq-needs">
        <legend>What can we help with?</legend>
        <div className="mds-services-list">
          {needs.map((n) => (
            <label key={n} className="mds-service-chip">
              <input
                type="checkbox"
                name="need"
                value={n}
                className="sr-only"
              />
              <span>{n}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="enq-field">
        <span>Anything we should know?</span>
        <textarea
          name="message"
          rows={4}
          maxLength={1200}
          placeholder="Your goals, your website or social links, your timeline..."
        />
      </label>
      <div className="enq-actions">
        <button type="submit" className="btn solid">
          Send on WhatsApp →
        </button>
        {mailto ? (
          <a href={mailto} className="btn ghost">
            Send by email instead
          </a>
        ) : (
          <a href={`mailto:${email}`} className="btn ghost">
            Email us instead
          </a>
        )}
      </div>
      <p className="enq-note" role="status" aria-live="polite">
        {note}
      </p>
    </form>
  );
}
