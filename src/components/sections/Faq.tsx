import { faqContent } from "@/content/faq";
import { MinusIcon, PlusIcon } from "@/components/Icons";

export function Faq() {
  return (
    <section id="faq" className="bg-sage py-16 md:py-24 border-t border-line">
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-start">
          <div className="md:col-span-4 space-y-4">
            <p className="section-label">{faqContent.label}</p>
            <h2>{faqContent.heading}</h2>
            <p className="text-muted text-[18px] leading-[1.6]">
              Plain answers on timelines, pricing, code ownership and support.
            </p>
          </div>

          <div className="md:col-span-8 bg-cream border border-line rounded-[8px] divide-y divide-line">
            {faqContent.items.map((item) => (
              <details key={item.id} className="group px-6 py-2">
                <summary className="cursor-pointer list-none font-heading text-xl font-bold text-ink min-h-[44px] py-3 flex items-center justify-between gap-4">
                  <span>{item.question}</span>
                  <span
                    aria-hidden="true"
                    className="w-8 h-8 rounded-[6px] border border-line bg-cream text-ink shrink-0 inline-flex items-center justify-center"
                  >
                    <PlusIcon className="w-4 h-4 group-open:hidden" />
                    <MinusIcon className="w-4 h-4 hidden group-open:block" />
                  </span>
                </summary>
                <p className="measure text-muted text-[18px] leading-[1.6] pb-5 pt-1">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
