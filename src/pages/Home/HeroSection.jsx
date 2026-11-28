import { ArrowLeft, Sparkles } from "lucide-react";
import { HERO_DATA } from "../../data/heroSlides";

export default function HeroSection() {
  return (
    <section
      dir="rtl"
      aria-label={HERO_DATA.title}
      className="sadeem-hero relative isolate flex h-[58svh] min-h-105 w-full flex-col justify-end overflow-hidden bg-[#FFFDFC] lg:block lg:h-[clamp(560px,84svh,820px)] lg:min-h-140"
    >
      <img
        src={HERO_DATA.image}
        alt={HERO_DATA.alt}
        width="1920"
        height="1080"
        loading="eager"
        fetchPriority="high"
        decoding="async"
        className="pointer-events-none absolute inset-x-0 top-0 h-[82%] w-full object-cover object-[24%_12%] sm:h-[84%] lg:inset-0 lg:h-full lg:object-[50%_18%]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[50%] bg-linear-to-t from-[#FFFDFC] via-[#FFFDFC]/92 via-55% to-transparent lg:hidden"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 hidden bg-[linear-gradient(to_left,#FFF9F8_0%,rgba(255,249,248,0.96)_22%,rgba(255,249,248,0.82)_38%,rgba(255,249,248,0.48)_52%,rgba(255,249,248,0.16)_66%,transparent_80%)] lg:block"
      />

      <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-col items-center justify-end px-5 pt-2 pb-0 text-center sm:px-8 sm:pb-6 lg:hidden">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-[24px] leading-[1.22] font-extrabold text-blush-deep sm:text-[28px]">
            {HERO_DATA.title}
          </h1>

          {HERO_DATA.description && (
            <p className="mx-auto mt-1.5 max-w-xs text-[13px] leading-[1.55] font-semibold text-muted-foreground sm:text-[14px]">
              {HERO_DATA.description}
            </p>
          )}

          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
            {HERO_DATA.buttonText && HERO_DATA.link && (
              <a
                href={HERO_DATA.link}
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-black px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-all duration-300 hover:bg-[#9E3B67] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3B67] focus-visible:ring-offset-2"
              >
                <span>{HERO_DATA.buttonText}</span>
                <ArrowLeft
                  className="size-3.5 transition-transform duration-300 group-hover:-translate-x-1"
                  aria-hidden="true"
                />
              </a>
            )}

            {HERO_DATA.secondaryButtonText && HERO_DATA.secondaryLink && (
              <a
                href={HERO_DATA.secondaryLink}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#9E3B67]/45 bg-white px-5 py-2.5 text-xs font-semibold text-[#9E3B67] shadow-2xs transition-all duration-300 hover:bg-[#9E3B67] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3B67] focus-visible:ring-offset-2"
              >
                <Sparkles className="size-3.5" aria-hidden="true" />
                <span>{HERO_DATA.secondaryButtonText}</span>
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="relative z-20 mx-auto hidden h-full w-full max-w-7xl items-center justify-start px-12 text-start lg:flex xl:px-16">
        <div className="w-full max-w-lg xl:max-w-xl">
          {HERO_DATA.subtitle && (
            <div className="mb-3.5 flex items-center justify-start gap-3 text-sm font-extrabold tracking-wide text-[#9E3B67]">
              <span className="h-px w-8 bg-[#9E3B67]/65" />
              <span>{HERO_DATA.subtitle}</span>
            </div>
          )}

          <h1 className="font-display font-extrabold text-black lg:text-5xl lg:leading-[1.32] xl:text-[58px] xl:leading-[1.3]">
            {HERO_DATA.title}
          </h1>

          {HERO_DATA.description && (
            <p className="mt-5 max-w-lg text-base leading-8 font-semibold text-muted-foreground xl:text-[17px]">
              {HERO_DATA.description}
            </p>
          )}

          <div className="mt-8 flex items-center justify-start gap-3.5">
            {HERO_DATA.buttonText && HERO_DATA.link && (
              <a
                href={HERO_DATA.link}
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-black px-7 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:bg-[#9E3B67] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3B67] focus-visible:ring-offset-2"
              >
                <span>{HERO_DATA.buttonText}</span>
                <ArrowLeft
                  className="size-4 transition-transform duration-300 group-hover:-translate-x-1"
                  aria-hidden="true"
                />
              </a>
            )}

            {HERO_DATA.secondaryButtonText && HERO_DATA.secondaryLink && (
              <a
                href={HERO_DATA.secondaryLink}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#9E3B67]/45 bg-white/95 px-6 py-3 text-sm font-semibold text-[#9E3B67] backdrop-blur-xs transition-all duration-300 hover:bg-[#9E3B67] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E3B67] focus-visible:ring-offset-2"
              >
                <Sparkles className="size-3.5" aria-hidden="true" />
                <span>{HERO_DATA.secondaryButtonText}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
