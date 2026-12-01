import { servicesContent } from "@/content/services";
import { PixelIcon } from "@/components/story/PixelIcon";
import type { PixelIconName } from "@/components/story/pixelIcons";

const SERVICE_ICONS: Record<string, PixelIconName> = {
  "01": "browser",
  "02": "phone",
  "03": "brackets",
  "04": "server",
};

export function Services() {
  return (
    <section
      id="services"
      className="bg-sage py-16 md:py-24 border-t border-line"
    >
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-start">
          <div className="md:col-span-4 space-y-4">
            <p className="section-label">{servicesContent.label}</p>
            <h2>{servicesContent.heading}</h2>
            <p className="text-muted text-[18px] leading-[1.6]">
              Websites, mobile apps and web apps built for startups and small
              businesses.
            </p>
          </div>

          <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {servicesContent.items.map((service) => {
              const iconName = SERVICE_ICONS[service.number] ?? "browser";
              return (
                <article
                  key={service.number}
                  className="bg-cream border border-line rounded-[8px] p-6 sm:p-7 flex flex-col justify-between gap-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-10 h-10 rounded-[6px] border border-line bg-cream font-body text-sm font-semibold text-cobalt inline-flex items-center justify-center">
                      {service.number}
                    </span>
                    <PixelIcon name={iconName} className="w-7 h-7" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-heading text-2xl font-bold text-ink">
                      {service.title}
                    </h3>
                    <p className="measure text-muted text-[18px] leading-[1.6]">
                      {service.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
