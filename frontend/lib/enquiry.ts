/**
 * Business enquiry hand-off, shared by the Book a Free Audit popup
 * (components/interactions/ConsultPopup.tsx) and the Contact page form
 * (components/contact/EnquiryForm.tsx).
 *
 * There is no server-side business enquiry endpoint yet: both open a
 * pre-filled WhatsApp chat with the agency, exactly as the popup always
 * has. Careers applications and partnership requests are a separate,
 * server-side flow (app/api/careers/*) and never go through here.
 */

const DONE_KEY = "mds_consult_done";

/** True once this browser has handed off an enquiry (the popup stops nudging). */
export function enquiryDone(): boolean {
  try {
    return localStorage.getItem(DONE_KEY) === "1";
  } catch {
    return false;
  }
}

export function markEnquiryDone(): void {
  try {
    localStorage.setItem(DONE_KEY, "1");
  } catch {}
}

export function whatsappUrl(number: string, message: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** The popup's original message, unchanged. */
export function auditMessage(name: string, need: string, phone: string) {
  return `Hi, I'm ${name}. I'd like a free audit call about ${need}. My number: ${phone}`;
}

export interface EnquiryFields {
  name: string;
  phone: string;
  email?: string;
  business?: string;
  needs: string[];
  message?: string;
}

/** Contact page message: the same opening as the popup, plus what the form adds. */
export function enquiryMessage(f: EnquiryFields): string {
  const lines = [
    `Hi, I'm ${f.name}${f.business ? ` from ${f.business}` : ""}.`,
    `I'm interested in: ${f.needs.length ? f.needs.join(", ") : "Not sure yet"}.`,
  ];
  if (f.message) lines.push(f.message);
  lines.push(`My number: ${f.phone}${f.email ? `. Email: ${f.email}` : ""}`);
  return lines.join("\n");
}

/** Same enquiry as an email, for visitors who prefer it to WhatsApp. */
export function enquiryMailto(email: string, f: EnquiryFields): string {
  const subject = `Enquiry from ${f.name}${f.business ? `, ${f.business}` : ""}`;
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(enquiryMessage(f))}`;
}
