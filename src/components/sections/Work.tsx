import Image from "next/image";
import { workContent } from "@/content/projects";
import { ArrowRightIcon } from "@/components/Icons";

export function Work() {
  if (workContent.projects.length === 0) {
    return null;
  }

  return (
    <section
      id="work"
      className="bg-cream py-16 md:py-24 border-t border-line"
    >
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-start">
          <div className="md:col-span-4 space-y-3">
            <p className="section-label">{workContent.label}</p>
            <h2>{workContent.heading}</h2>
          </div>

          <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {workContent.projects.map((project) => (
              <article
                key={project.name}
                className="bg-cream border border-line rounded-[8px] overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] border-b border-line bg-cream overflow-hidden">
                  <Image
                    src={project.screenshot.src}
                    alt={project.screenshot.alt}
                    width={project.screenshot.width}
                    height={project.screenshot.height}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex flex-col gap-3 flex-1">
                  <h3 className="font-heading text-2xl font-bold text-ink">
                    {project.name}
                  </h3>
                  <p className="measure text-muted text-[18px] leading-[1.6]">
                    {project.problem}
                  </p>
                  <ul
                    className="flex flex-wrap gap-2 pt-1"
                    aria-label="Technology used"
                  >
                    {project.tech.map((item) => (
                      <li
                        key={item}
                        className="font-body text-xs font-semibold text-ink border border-line rounded-[4px] px-2.5 py-1"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                  <div className="pt-2 mt-auto">
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-body text-base font-semibold text-cobalt hover:text-cobalt-hover inline-flex items-center gap-2 min-h-[44px]"
                    >
                      <span>Live site</span>
                      <ArrowRightIcon />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
