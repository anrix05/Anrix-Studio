import { siteContent } from "@/content/site";
import { ContactForm } from "@/components/ContactForm";
import { PixelIcon } from "@/components/story/PixelIcon";

export function Contact() {
  return (
    <section
      id="contact"
      className="bg-cream py-16 md:py-24 border-t border-line"
    >
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12 items-start">
          <div className="md:col-span-5 space-y-6">
            <div className="space-y-3">
              <p className="section-label">{siteContent.contact.label}</p>
              <h2>
                Tell us what <span className="text-cobalt">you need.</span>
              </h2>
            </div>

            <p className="measure text-muted text-[18px] leading-[1.6]">
              Share a short description of your website or app. We will reply
              with a plain scope, a timeline and a price.
            </p>

            <div className="space-y-4">
              <div className="bg-cream border border-line rounded-[8px] p-5 flex items-center justify-between gap-4">
                <div>
                  <p className="section-label mb-1">Email</p>
                  <a
                    href={`mailto:${siteContent.contact.email}`}
                    className="font-body text-base font-semibold text-cobalt hover:text-cobalt-hover underline underline-offset-4 inline-flex items-center min-h-[44px]"
                  >
                    {siteContent.contact.email}
                  </a>
                </div>
                <PixelIcon name="envelope" className="w-7 h-7 shrink-0" />
              </div>

              <div className="bg-cream border border-line rounded-[8px] p-5 flex items-center justify-between gap-4">
                <div>
                  <p className="section-label mb-1">WhatsApp</p>
                  <a
                    href={siteContent.contact.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-body text-base font-semibold text-cobalt hover:text-cobalt-hover underline underline-offset-4 inline-flex items-center min-h-[44px]"
                  >
                    {siteContent.contact.whatsappNumber}
                  </a>
                </div>
                <PixelIcon name="phone" className="w-7 h-7 shrink-0" />
              </div>
            </div>
          </div>

          <div className="md:col-span-7 bg-cream border border-line rounded-[8px] overflow-hidden">
            <div className="px-6 py-3.5 border-b border-line flex items-center justify-between">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="w-2 h-2 bg-ink block" />
                <span className="w-2 h-2 bg-ink block" />
                <span className="w-2 h-2 bg-ink block" />
              </div>
              <span className="font-body text-xs font-semibold uppercase tracking-[0.08em] text-muted">
                Project enquiry
              </span>
            </div>
            <div className="p-6 sm:p-8">
              <ContactForm />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
