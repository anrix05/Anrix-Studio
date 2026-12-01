import Link from "next/link";
import { siteContent } from "@/content/site";
import { workContent } from "@/content/projects";
import { ArrowRightIcon } from "@/components/Icons";

export function Hero() {
  const hasProjects = workContent.projects.length > 0;

  return (
    <section className="bg-cream py-16 md:py-24">
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 items-start">
          <div className="md:col-span-7 space-y-6">
            <p className="section-label">{siteContent.hero.label}</p>
            <h1>
              {siteContent.hero.headingPrefix}
              <span className="text-cobalt">
                {siteContent.hero.headingHighlight}
              </span>
            </h1>
            <p className="measure text-muted text-[18px] leading-[1.6]">
              {siteContent.hero.subheading}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link
                href="#contact"
                className="font-body text-base font-semibold bg-cobalt text-white hover:bg-cobalt-hover px-6 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[6px]"
              >
                <span>{siteContent.hero.primaryCta}</span>
                <ArrowRightIcon />
              </Link>
              {hasProjects && (
                <Link
                  href="#work"
                  className="font-body text-base font-semibold border-[1.5px] border-ink text-ink hover:bg-ink hover:text-cream px-6 min-h-[44px] inline-flex items-center justify-center rounded-[6px]"
                >
                  {siteContent.hero.secondaryCta}
                </Link>
              )}
            </div>
          </div>

          <aside
            aria-label="Studio summary"
            className="md:col-span-5 bg-sage border border-line rounded-[8px] p-6 sm:p-8"
          >
            <dl className="divide-y divide-ink/15">
              {siteContent.hero.panelRows.map((row, index) => (
                <div
                  key={row.label}
                  className={
                    index === 0
                      ? "pb-5"
                      : index === siteContent.hero.panelRows.length - 1
                        ? "pt-5"
                        : "py-5"
                  }
                >
                  <dt className="font-body text-[13px] font-semibold uppercase tracking-[0.08em] text-muted">
                    {row.label}
                  </dt>
                  <dd className="mt-1 font-heading text-lg font-semibold text-ink">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </div>
    </section>
  );
}
