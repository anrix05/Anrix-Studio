// TODO: Have a lawyer review these terms and conditions before launch.

import type { Metadata } from "next";
import Link from "next/link";
import { siteContent } from "@/content/site";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Terms for using the Anrix Studio website at anrix.tech.",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsPage() {
  return (
    <article className="bg-cream pt-28 md:pt-32 pb-16 md:pb-24">
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <div className="max-w-[65ch] space-y-8">
          <header className="space-y-4">
            <p className="section-label">Legal</p>
            <h1>Terms and Conditions</h1>
            <p className="text-muted text-base">
              {/* TODO: Replace with the actual launch date before going live. */}
              Last updated: [TODO: Add launch date]
            </p>
          </header>

          <section className="space-y-3">
            <h2 className="text-2xl">Use of this website</h2>
            <p className="text-ink">
              You may browse anrix.tech and use the contact form to enquire
              about web or app development services from Anrix Studio. You must
              not attempt to disrupt the site, bypass rate limits, or submit
              automated spam.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl">No warranty on site content</h2>
            <p className="text-ink">
              We aim to keep the information on this website accurate and
              current, but all content is provided as general information only,
              without any warranty of any kind.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl">Project work</h2>
            <p className="text-ink">
              Submitting a contact form enquiry does not create a client
              relationship or binding quote. All design and development work is
              governed by a separate written agreement signed by you and Anrix
              Studio, covering scope, timeline, fees, and ownership.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl">Contact</h2>
            <p className="text-ink">
              If you have questions about these terms, email{" "}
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

