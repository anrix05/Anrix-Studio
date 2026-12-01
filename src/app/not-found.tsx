import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you requested could not be found on anrix.tech.",
};

export default function NotFound() {
  return (
    <section className="bg-cream pt-28 md:pt-32 pb-16 md:pb-24">
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <div className="max-w-[65ch] space-y-6">
          <p className="section-label">404</p>
          <h1>Page not found.</h1>
          <p className="text-muted text-[18px] leading-[1.6]">
            The page you are looking for does not exist or may have moved.
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="font-body text-base font-semibold bg-cobalt text-white hover:bg-cobalt-hover px-6 min-h-[44px] inline-flex items-center justify-center rounded-[6px]"
            >
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

