// TODO: Have a lawyer review this privacy policy text before launch.

import type { Metadata } from "next";
import Link from "next/link";
import { siteContent } from "@/content/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Anrix Studio handles information submitted through the contact form on anrix.tech.",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <article className="bg-cream pt-28 md:pt-32 pb-16 md:pb-24">
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <div className="max-w-[65ch] space-y-8">
          <header className="space-y-4">
            <p className="section-label">Legal</p>
            <h1>Privacy Policy</h1>
            <p className="text-muted text-base">
              {/* TODO: Replace with the actual launch date before going live. */}
              Last updated: [TODO: Add launch date]
            </p>
          </header>

          <section className="space-y-3">
            <h2 className="text-2xl">What we collect</h2>
            <p className="text-ink">
              When you submit the contact form on anrix.tech, we collect only
              the details you enter: your name, email address, project type,
              optional budget range, and message.
            </p>
            <p className="text-ink">
              This website does not use analytics scripts and does not set
              tracking cookies.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl">Why we collect it</h2>
            <p className="text-ink">
              We use this information solely to read your enquiry, reply to you,
              and prepare a project scope, timeline, and price if you ask for
              one. We do not sell your details or add you to marketing lists.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl">Who processes this information</h2>
            <p className="text-ink">
              Form submissions are delivered to our inbox through our email
              delivery provider (Resend) and served by our website hosting
              provider (Vercel). These providers process the data only to
              deliver the website and forward your message to us.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl">How long we keep it</h2>
            <p className="text-ink">
              We keep your enquiry emails only for as long as needed to respond
              to you, discuss a project, or maintain records for active or past
              client work.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl">How to request deletion</h2>
            <p className="text-ink">
              You can ask us to delete your contact details or messages at any
              time by emailing{" "}
              <a
                href={`mailto:${siteContent.contact.email}`}
                className="text-cobalt hover:text-cobalt-hover underline underline-offset-4"
              >
                {siteContent.contact.email}
              </a>
              .
            </p>
          </section>

          <div className="pt-4 border-t border-line">
            <Link
              href="/"
              className="font-body text-base font-semibold text-cobalt hover:text-cobalt-hover inline-flex items-center min-h-[44px]"
            >
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

