"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { siteContent } from "@/content/site";
import { contactSchema } from "@/lib/contact-schema";
import { ArrowRightIcon } from "@/components/Icons";

type FieldName = "name" | "email" | "projectType" | "budget" | "message";

const fieldElementId: Record<FieldName, string> = {
  name: "contact-name",
  email: "contact-email",
  projectType: "contact-project-type",
  budget: "contact-budget",
  message: "contact-message",
};

const fieldOrder: FieldName[] = [
  "name",
  "email",
  "projectType",
  "budget",
  "message",
];

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [projectType, setProjectType] = useState<string>("");
  const [budget, setBudget] = useState<string>("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState("");

  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");

  function focusFirstInvalid(fieldErrors: Partial<Record<FieldName, string>>) {
    const firstField = fieldOrder.find((field) => Boolean(fieldErrors[field]));
    if (firstField) {
      document.getElementById(fieldElementId[firstField])?.focus();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    setStatusMessage("");

    const parsed = contactSchema.safeParse({
      name,
      email,
      projectType,
      budget,
      message,
      company,
    });

    if (!parsed.success) {
      const nextErrors: Partial<Record<FieldName, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as FieldName;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      setStatus("error");
      setStatusMessage("Please fix the errors in the form and try again.");
      focusFirstInvalid(nextErrors);
      return;
    }

    setStatus("submitting");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: Partial<Record<FieldName, string>>;
      } | null;

      if (!response.ok || !data?.ok) {
        if (data?.fieldErrors) {
          setErrors(data.fieldErrors);
          focusFirstInvalid(data.fieldErrors);
        }
        setStatus("error");
        setStatusMessage(
          data?.error ?? "We could not send your message right now."
        );
        return;
      }

      setStatus("success");
      setStatusMessage(
        "Thanks. Your message has been sent. We will reply with a scope, timeline and price."
      );
      setName("");
      setEmail("");
      setProjectType("");
      setBudget("");
      setMessage("");
      setCompany("");
    } catch {
      setStatus("error");
      setStatusMessage("We could not send your message right now.");
    }
  }

  function getFieldClass(hasError: boolean) {
    return `w-full min-h-[44px] bg-cream text-ink border rounded-[6px] px-3.5 py-2.5 text-base font-body placeholder:text-muted/70 focus:border-ink ${
      hasError ? "border-danger" : "border-line"
    }`;
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {/* Honeypot field: hidden from users and screen readers, not tab-focusable */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-company">Company</label>
        <input
          id="contact-company"
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="contact-name"
          className="block font-body text-sm font-semibold text-ink"
        >
          Name <span className="text-muted font-normal">(required)</span>
        </label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
          className={getFieldClass(Boolean(errors.name))}
          placeholder="Your name"
        />
        {errors.name && (
          <p id="contact-name-error" className="text-sm text-danger font-semibold">
            {errors.name}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="contact-email"
          className="block font-body text-sm font-semibold text-ink"
        >
          Email <span className="text-muted font-normal">(required)</span>
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "contact-email-error" : undefined}
          className={getFieldClass(Boolean(errors.email))}
          placeholder="you@company.com"
        />
        {errors.email && (
          <p id="contact-email-error" className="text-sm text-danger font-semibold">
            {errors.email}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label
            htmlFor="contact-project-type"
            className="block font-body text-sm font-semibold text-ink"
          >
            Project type{" "}
            <span className="text-muted font-normal">(required)</span>
          </label>
          <select
            id="contact-project-type"
            name="projectType"
            required
            value={projectType}
            onChange={(e) => setProjectType(e.target.value)}
            aria-invalid={Boolean(errors.projectType)}
            aria-describedby={
              errors.projectType ? "contact-project-type-error" : undefined
            }
            className={getFieldClass(Boolean(errors.projectType))}
          >
            <option value="">Select a type</option>
            {siteContent.contact.projectTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.projectType && (
            <p
              id="contact-project-type-error"
              className="text-sm text-danger font-semibold"
            >
              {errors.projectType}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-budget"
            className="block font-body text-sm font-semibold text-ink"
          >
            Budget range{" "}
            <span className="text-muted font-normal">(optional)</span>
          </label>
          <select
            id="contact-budget"
            name="budget"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className={getFieldClass(false)}
          >
            <option value="">Prefer not to say</option>
            {siteContent.contact.budgetRanges.map((range) => (
              <option key={range} value={range}>
                {range}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="contact-message"
          className="block font-body text-sm font-semibold text-ink"
        >
          Project details{" "}
          <span className="text-muted font-normal">(required)</span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          className={`${getFieldClass(Boolean(errors.message))} min-h-[132px] resize-y`}
          placeholder="Tell us what you are building, who it is for, and your target timeline."
        />
        {errors.message && (
          <p
            id="contact-message-error"
            className="text-sm text-danger font-semibold"
          >
            {errors.message}
          </p>
        )}
      </div>

      <div className="pt-1 space-y-4">
        <button
          type="submit"
          disabled={status === "submitting"}
          className="font-body text-base font-semibold bg-cobalt text-white hover:bg-cobalt-hover disabled:opacity-70 px-6 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[6px] cursor-pointer"
        >
          <span>{status === "submitting" ? "Sending..." : "Send message"}</span>
          <ArrowRightIcon />
        </button>

        <div aria-live="polite" className="min-h-[1.5rem]">
          {status === "success" && (
            <p className="border border-ink bg-sage px-4 py-3 rounded-[6px] text-ink text-base font-semibold">
              {statusMessage}
            </p>
          )}
          {status === "error" && (
            <div className="border border-danger bg-cream px-4 py-3 rounded-[6px] text-ink text-base space-y-1">
              <p className="font-semibold text-danger">{statusMessage}</p>
              <p className="text-sm text-muted">
                You can also email us directly at{" "}
                <a
                  href={`mailto:${siteContent.contact.email}`}
                  className="text-cobalt hover:text-cobalt-hover underline underline-offset-4"
                >
                  {siteContent.contact.email}
                </a>
                .
              </p>
            </div>
          )}
        </div>

        <p className="text-sm text-muted">
          By submitting this form, you agree to our{" "}
          <Link
            href="/privacy"
            className="text-cobalt hover:text-cobalt-hover underline underline-offset-4"
          >
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </form>
  );
}
