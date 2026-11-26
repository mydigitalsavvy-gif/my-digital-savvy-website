"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { JobModel } from "@/types/careers";
import { CAREERS_CONTACT } from "@/lib/careers/contact";
import {
  APPLICATION_LIMITS,
  applicationWhatsAppHref,
  validateApplication,
  type ApplicationErrors,
  type ApplicationField,
  type WhatsAppApplication,
} from "@/lib/careers/whatsapp-application";

type Stage = "form" | "opened" | "blocked";

const EMPTY = {
  fullName: "",
  phone: "",
  email: "",
  experience: "",
  intro: "",
  link: "",
};

/**
 * "Apply now" popup for a job card. A native modal <dialog>: the rest of
 * the page is inert while it is open, Escape closes it, focus starts on
 * the first field and returns to the job's Apply button on close.
 *
 * Sending opens HR's WhatsApp chat with the application prefilled. The
 * candidate still has to press Send there, so the popup says exactly that
 * and never reports the application as submitted. The details are not
 * stored, logged or sent anywhere by the website. WhatsApp is opened with
 * window.open (not a link) so the sitewide link-click analytics never sees
 * the prefilled message.
 */
export function ApplyModal({
  job,
  onClose,
}: {
  job: JobModel | null;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const uid = useId();
  const [stage, setStage] = useState<Stage>("form");
  const [errors, setErrors] = useState<ApplicationErrors>({});
  const [values, setValues] = useState(EMPTY);
  const [href, setHref] = useState("");

  // Open as a modal whenever a job is chosen. The parent remounts this
  // component per job (key), so every application starts empty.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !job) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    if (!dialog.open) dialog.showModal();
    // Start on the first field, not the close button.
    dialog.querySelector<HTMLInputElement>('input[name="fullName"]')?.focus();
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [job]);

  if (!job) return null;

  const id = (name: string) => `${uid}-${name}`;
  const errorId = (name: ApplicationField) =>
    errors[name] ? `${uid}-${name}-error` : undefined;
  const application = (): WhatsAppApplication => ({
    ...values,
    position: job.title,
  });

  const close = () => dialogRef.current?.close();
  const onDialogClose = () => {
    onClose();
    returnFocus.current?.focus?.();
  };

  const set = (name: keyof typeof EMPTY) => (value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const openWhatsApp = (url: string): boolean => {
    const win = window.open(url, "_blank");
    if (win) win.opener = null;
    return Boolean(win);
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const app = application();
    const found = validateApplication(app);
    setErrors(found);
    const first = (Object.keys(found) as ApplicationField[])[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const url = applicationWhatsAppHref(app);
    setHref(url);
    setStage(openWhatsApp(url) ? "opened" : "blocked");
  };

  return (
    <dialog
      ref={dialogRef}
      className="cy-apply-dialog"
      aria-labelledby={id("title")}
      aria-describedby={id("intro")}
      onClose={onDialogClose}
    >
      <div className="cy-apply-head">
        <div>
          <p className="label">Apply via WhatsApp</p>
          <h2 id={id("title")}>{job.title}</h2>
        </div>
        <button
          type="button"
          className="cy-apply-close"
          onClick={close}
          aria-label="Close application form"
        >
          <svg
            width="18"
            height="18"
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
      </div>

      {stage === "form" ? (
        <>
          <p className="cy-apply-intro" id={id("intro")}>
            Fill in your details and we&apos;ll open WhatsApp with your
            application ready to send to our HR team (
            {CAREERS_CONTACT.phoneDisplay}).
          </p>
          <form
            ref={formRef}
            className="cy-form cy-apply-form"
            onSubmit={onSubmit}
            noValidate
          >
            <div className="cy-field">
              <label htmlFor={id("fullName")}>Full name *</label>
              <input
                id={id("fullName")}
                name="fullName"
                type="text"
                autoComplete="name"
                required
                maxLength={APPLICATION_LIMITS.fullName}
                value={values.fullName}
                onChange={(e) => set("fullName")(e.target.value)}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errorId("fullName")}
              />
              {errors.fullName ? (
                <span className="cy-field-error" id={errorId("fullName")}>
                  {errors.fullName}
                </span>
              ) : null}
            </div>

            <div className="cy-field-row">
              <div className="cy-field">
                <label htmlFor={id("phone")}>WhatsApp / mobile number *</label>
                <input
                  id={id("phone")}
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  maxLength={APPLICATION_LIMITS.phone}
                  value={values.phone}
                  onChange={(e) => set("phone")(e.target.value)}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errorId("phone")}
                />
                {errors.phone ? (
                  <span className="cy-field-error" id={errorId("phone")}>
                    {errors.phone}
                  </span>
                ) : null}
              </div>
              <div className="cy-field">
                <label htmlFor={id("email")}>Email *</label>
                <input
                  id={id("email")}
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={APPLICATION_LIMITS.email}
                  value={values.email}
                  onChange={(e) => set("email")(e.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errorId("email")}
                />
                {errors.email ? (
                  <span className="cy-field-error" id={errorId("email")}>
                    {errors.email}
                  </span>
                ) : null}
              </div>
            </div>

            <div className="cy-field">
              <label htmlFor={id("position")}>Position applied for</label>
              <input
                id={id("position")}
                name="position"
                type="text"
                value={job.title}
                readOnly
              />
            </div>

            <div className="cy-field">
              <label htmlFor={id("experience")}>Experience</label>
              <input
                id={id("experience")}
                name="experience"
                type="text"
                maxLength={APPLICATION_LIMITS.experience}
                placeholder="e.g. Fresher, or 2 years in social media"
                value={values.experience}
                onChange={(e) => set("experience")(e.target.value)}
              />
            </div>

            <div className="cy-field">
              <label htmlFor={id("intro-field")}>Short introduction</label>
              <textarea
                id={id("intro-field")}
                name="intro"
                rows={4}
                maxLength={APPLICATION_LIMITS.intro}
                placeholder="A few lines about you and why this role"
                value={values.intro}
                onChange={(e) => set("intro")(e.target.value)}
              />
            </div>

            <div className="cy-field">
              <label htmlFor={id("link")}>
                Portfolio or résumé link (optional)
              </label>
              <input
                id={id("link")}
                name="link"
                type="url"
                inputMode="url"
                maxLength={APPLICATION_LIMITS.link}
                placeholder="https://"
                value={values.link}
                onChange={(e) => set("link")(e.target.value)}
                aria-invalid={Boolean(errors.link)}
                aria-describedby={
                  errors.link ? errorId("link") : id("link-hint")
                }
              />
              {errors.link ? (
                <span className="cy-field-error" id={errorId("link")}>
                  {errors.link}
                </span>
              ) : (
                <span className="cy-field-hint" id={id("link-hint")}>
                  A Google Drive, Behance or LinkedIn link works well. Files are
                  not uploaded here.
                </span>
              )}
            </div>

            <p className="cy-apply-note" id={id("consent")}>
              <strong>Before you continue:</strong> continuing shares the
              details above with WhatsApp (a Meta service) to prefill your
              message. Our HR team receives them only after you press Send in
              WhatsApp. This website does not store them.
            </p>
            <button
              type="submit"
              className="btn solid"
              aria-describedby={id("consent")}
            >
              Send Application via WhatsApp
            </button>
          </form>
        </>
      ) : (
        <div className="cy-apply-next" role="status" id={id("intro")}>
          {stage === "opened" ? (
            <>
              <h3>One more step: press Send in WhatsApp</h3>
              <p>
                WhatsApp has opened with your application to our HR team filled
                in. It has not been sent to our HR team yet. Check the message,
                then press <strong>Send</strong> in WhatsApp.
              </p>
            </>
          ) : (
            <>
              <h3>Open WhatsApp to send your application</h3>
              <p>
                Your browser didn&apos;t open WhatsApp automatically. Use the
                button below, then press <strong>Send</strong> in WhatsApp.
              </p>
            </>
          )}
          <div className="cy-apply-actions">
            <button
              type="button"
              className="btn solid"
              onClick={() => openWhatsApp(href)}
            >
              {stage === "opened" ? "Open WhatsApp again" : "Open WhatsApp"}
            </button>
            <button
              type="button"
              className="btn ghost"
              onClick={() => setStage("form")}
            >
              Edit details
            </button>
          </div>
          <p className="cy-field-hint">
            No WhatsApp? Email HR at{" "}
            <a href={`mailto:${CAREERS_CONTACT.email}`}>
              {CAREERS_CONTACT.email}
            </a>
            .
          </p>
        </div>
      )}
    </dialog>
  );
}
