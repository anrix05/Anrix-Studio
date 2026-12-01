import { processContent } from "@/content/process";
import { PixelIcon } from "@/components/story/PixelIcon";
import type { PixelIconName } from "@/components/story/pixelIcons";

const STEP_ICONS: Record<string, PixelIconName> = {
  "01": "cursor",
  "02": "check",
  "03": "brackets",
  "04": "server",
};

export function Process() {
  return (
    <section
      id="process"
      className="bg-cream py-16 md:py-24 border-t border-line"
    >
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-end">
          <div className="md:col-span-5 space-y-3">
            <p className="section-label">{processContent.label}</p>
            <h2>
              How we <span className="text-cobalt">work.</span>
            </h2>
          </div>
          <div className="md:col-span-7">
            <p className="measure text-muted text-[18px] leading-[1.6]">
              Four plain steps from first conversation to launch.
            </p>
          </div>
        </div>

        <div className="relative">
          {/* Horizontal connecting line on desktop */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-5 left-0 right-0 h-px bg-line"
          />
          {/* Vertical connecting line on mobile */}
          <div
            aria-hidden="true"
            className="md:hidden absolute top-0 bottom-0 left-5 w-px bg-line"
          />

          <ol className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {processContent.steps.map((step) => {
              const iconName = STEP_ICONS[step.number] ?? "check";
              return (
                <li
                  key={step.number}
                  className="relative pl-14 md:pl-0 flex flex-col gap-4"
                >
                  <span className="absolute left-0 top-0 md:relative z-10 w-10 h-10 rounded-[6px] border border-ink bg-cream font-body text-sm font-semibold text-cobalt inline-flex items-center justify-center">
                    {step.number}
                  </span>
                  <div className="bg-cream border border-line rounded-[8px] p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <h3 className="font-heading text-xl font-bold text-ink">
                        {step.title}
                      </h3>
                      <p className="measure text-muted text-[17px] leading-[1.6]">
                        {step.description}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-line flex items-center justify-between">
                      <span className="font-body text-xs font-semibold uppercase tracking-[0.08em] text-muted">
                        Step {step.number}
                      </span>
                      <PixelIcon name={iconName} className="w-5 h-5" />
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
