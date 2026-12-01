import Link from "next/link";
import { siteContent } from "@/content/site";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-ink text-cream">
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-6 space-y-4">
            <Link
              href="/"
              aria-label="Anrix Studio home"
              className="inline-flex items-center min-h-[44px] py-1"
            >
              <Logo className="h-7 w-auto" tone="cream" />
            </Link>
            <p className="text-cream/85 text-base max-w-[44ch]">
              {siteContent.location}. Websites, mobile apps and web apps for
              startups and small businesses.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="font-body text-[13px] font-semibold uppercase tracking-[0.08em] text-cream/75">
              Contact
            </p>
            <div>
              <a
                href={`mailto:${siteContent.contact.email}`}
                className="inline-flex items-center min-h-[44px] text-cream underline underline-offset-4 hover:text-cream/80"
              >
                {siteContent.contact.email}
              </a>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="font-body text-[13px] font-semibold uppercase tracking-[0.08em] text-cream/75">
              Legal
            </p>
            <ul className="flex flex-col gap-1">
              {siteContent.footer.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center min-h-[44px] text-cream hover:underline underline-offset-4"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-cream/20 text-sm text-cream/80">
          <p>{siteContent.footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
