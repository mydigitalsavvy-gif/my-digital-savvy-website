import { careersWhatsAppHref } from "./contact";

/**
 * The careers "Apply now" popup: validation and the WhatsApp message.
 *
 * Nothing is stored or sent by the website. The candidate's details only
 * become a prefilled WhatsApp message to HR, which the candidate sends
 * themselves. A wa.me link cannot send a message on its own, so the page
 * must never claim the application was submitted.
 */

export interface WhatsAppApplication {
  fullName: string;
  phone: string;
  email: string;
  position: string;
  experience: string;
  intro: string;
  link: string;
}

export type ApplicationField = keyof WhatsAppApplication;
export type ApplicationErrors = Partial<Record<ApplicationField, string>>;

export const APPLICATION_LIMITS = {
  fullName: 80,
  phone: 20,
  email: 120,
  experience: 60,
  intro: 600,
  link: 300,
} as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** The number's digits only (spaces, dashes, brackets and "+" dropped). */
function phoneDigits(value: string): string {
  return value.replace(/[^\d]/g, "");
}

/** A full link, or a bare domain (drive.google.com/...) read as https. */
export function normaliseLink(value: string): string | null {
  const raw = value.trim();
  if (!raw) return "";
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    if (!/^https?:$/.test(url.protocol) || !url.hostname.includes("."))
      return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function validateApplication(v: WhatsAppApplication): ApplicationErrors {
  const errors: ApplicationErrors = {};
  if (v.fullName.trim().length < 2) errors.fullName = "Enter your full name.";

  const digits = phoneDigits(v.phone);
  const plain = v.phone.trim();
  const indian =
    /^[6-9]\d{9}$/.test(digits) || /^(91|0)[6-9]\d{9}$/.test(digits);
  const international =
    plain.startsWith("+") && digits.length >= 10 && digits.length <= 15;
  if (!plain) errors.phone = "Enter your WhatsApp or mobile number.";
  else if (!indian && !international)
    errors.phone =
      "Enter a valid 10-digit mobile number, or include your country code (+91…).";

  if (!v.email.trim()) errors.email = "Enter your email address.";
  else if (!EMAIL.test(v.email.trim()))
    errors.email = "Enter a valid email address.";

  if (normaliseLink(v.link) === null)
    errors.link = "Enter a full link, for example https://drive.google.com/…";

  return errors;
}

/** The message HR receives, laid out for WhatsApp (*bold* is WhatsApp markup). */
export function buildApplicationMessage(v: WhatsAppApplication): string {
  const clean = (s: string) =>
    s
      .trim()
      .replace(/\r\n?/g, "\n")
      .replace(/\n{3,}/g, "\n\n");
  const link = normaliseLink(v.link) || "";
  const lines = [
    `*Job application: ${clean(v.position)}*`,
    "",
    `Hello My Digital Savvy HR team, I would like to apply for the ${clean(v.position)} position.`,
    "",
    `*Name:* ${clean(v.fullName)}`,
    `*WhatsApp/Mobile:* ${clean(v.phone)}`,
    `*Email:* ${clean(v.email)}`,
    `*Position:* ${clean(v.position)}`,
  ];
  if (clean(v.experience)) lines.push(`*Experience:* ${clean(v.experience)}`);
  if (link) lines.push(`*Portfolio/Resume:* ${link}`);
  if (clean(v.intro)) lines.push("", "*About me:*", clean(v.intro));
  lines.push("", "Sent from the Careers page at mydigitalsavvy.com");
  return lines.join("\n");
}

/** wa.me link to HR's WhatsApp with the application prefilled. */
export function applicationWhatsAppHref(v: WhatsAppApplication): string {
  return careersWhatsAppHref(buildApplicationMessage(v));
}
