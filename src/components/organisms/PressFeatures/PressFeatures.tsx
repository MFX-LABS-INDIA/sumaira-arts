import { ArrowUpRight, Newspaper } from "lucide-react";
import type { PressFeature } from "@/data/artist";
import { SectionHeading } from "@/components/molecules/SectionHeading";

export function PressFeatures({ items }: { items: PressFeature[] }) {
  return (
    <div>
      <SectionHeading
        eyebrow="In the News"
        title="Featured Press & Media"
        description="Selected interviews, profiles, and editorial spotlights covering Sumaira's calligraphy, textured abstracts, and exhibitions."
      />

      <div className="mt-8 grid grid-cols-1 gap-5 sm:mt-10 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {items.map((item, index) => {
          const spanTabletLast = items.length % 2 === 1 && index === items.length - 1;
          return (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`group flex h-full flex-col rounded-card border border-light bg-white p-6 transition-colors duration-300 hover:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:p-7 ${
                spanTabletLast ? "md:col-span-2 lg:col-span-1" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-ice px-3 py-1 text-micro font-semibold uppercase tracking-caps text-brand">
                  <Newspaper className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {item.publication}
                </span>
                <span className="text-micro font-medium uppercase tracking-caps text-mist">
                  {item.type}
                </span>
              </div>

              <h3 className="mt-5 font-serif text-xl font-medium leading-snug tracking-tight text-deep transition-colors group-hover:text-brand">
                {item.title}
              </h3>

              <p className="mt-2.5 text-sm leading-relaxed text-steel">
                {item.excerpt}
              </p>

              <div className="mt-auto pt-6">
                <div className="flex items-center justify-between gap-3 border-t border-light pt-4 text-xs font-semibold text-brand">
                  <span className="truncate font-mono text-[11px] font-medium text-mist">
                    {item.domain}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 uppercase tracking-wider">
                    Read Article
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}
