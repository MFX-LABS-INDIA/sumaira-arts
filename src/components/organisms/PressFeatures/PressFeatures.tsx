import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { PressFeature } from "@/data/artist";
import { SkeletonImage } from "@/components/atoms/SkeletonImage";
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
              className={`group flex h-full flex-col overflow-hidden rounded-card border border-light bg-white transition-colors duration-300 hover:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                spanTabletLast ? "md:col-span-2 lg:col-span-1" : ""
              }`}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-ice">
                <SkeletonImage
                  src={item.thumbnail}
                  alt={item.thumbnailAlt}
                  fill
                  sizes="(min-width: 1280px) 380px, (min-width: 1024px) 31vw, (min-width: 768px) 46vw, 100vw"
                  className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transform-none"
                />
                <span className="absolute end-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-micro font-semibold uppercase tracking-caps text-brand backdrop-blur-xs">
                  {item.type}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="flex h-9 items-center gap-2.5">
                  {item.logoStyle === "wordmark" ? (
                    <div className="relative h-7 w-36 shrink-0">
                      <Image
                        src={item.logo}
                        alt={item.publication}
                        fill
                        sizes="144px"
                        className="object-contain object-left"
                      />
                    </div>
                  ) : (
                    <>
                      <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-control border border-light bg-black">
                        <Image
                          src={item.logo}
                          alt=""
                          fill
                          sizes="32px"
                          className="object-cover"
                        />
                      </div>
                      <span className="truncate text-sm font-semibold tracking-tight text-deep">
                        {item.publication}
                      </span>
                    </>
                  )}
                </div>

                <h3 className="mt-4 font-serif text-xl font-medium leading-snug tracking-tight text-deep transition-colors group-hover:text-brand">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-steel">
                  {item.excerpt}
                </p>

                <div className="mt-auto pt-5">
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
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}
