"use client";

import { useSiteConfig } from "@/components/SiteConfigProvider";
import { ClockIcon, MapPinIcon, ShieldCheckIcon, StarIcon } from "@/components/Icons";

export default function HeroBanner() {
  const config = useSiteConfig();

  return (
    <section className="relative overflow-hidden bg-slate-950 text-white border-b border-slate-800/80">
      <div className="hero-grid absolute inset-0 opacity-70 pointer-events-none" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full opacity-25 blur-3xl"
        style={{ background: "var(--brand)" }}
        aria-hidden="true"
      />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-14 sm:pt-11 sm:pb-16">
        <div className="flex flex-wrap items-center gap-2 mb-4 animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-slate-100 backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
            {config.badgeText}
          </span>
          {config.contact.responseTime && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-400/25 px-3 py-1 text-xs font-mono font-medium text-amber-300">
              <ClockIcon className="h-3.5 w-3.5" />
              {config.contact.responseTime}
            </span>
          )}
        </div>

        <div className="max-w-2xl animate-fade-up">
          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.12] text-white">
            Cotiza tu taller mecánico{" "}
            <span className="text-amber-400">en menos de 1 minuto</span>
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
            {config.tagline}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs sm:text-sm text-slate-300">
          {config.trust && (
            <>
              <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                <StarIcon className="h-4 w-4 text-amber-400" />
                {config.trust.rating}
                <span className="font-normal text-slate-400">
                  (+{config.trust.reviewCount} clientes)
                </span>
              </span>
              <span className="hidden sm:inline text-slate-700" aria-hidden="true">•</span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheckIcon className="h-4 w-4 text-emerald-400" />
                +{config.trust.yearsExperience} años de experiencia
              </span>
            </>
          )}
          <span className="hidden sm:inline text-slate-700" aria-hidden="true">•</span>
          <span className="inline-flex items-center gap-1.5">
            <MapPinIcon className="h-4 w-4 text-amber-400" />
            {config.contact.sector}
          </span>
        </div>

        <div className="mt-7 grid grid-cols-3 gap-2 sm:gap-3 max-w-2xl">
          {[
            { num: "01", label: "Elige tu carro y servicio" },
            { num: "02", label: "Envía tu orden por WhatsApp" },
            { num: "03", label: "Recibe precio y agenda cita" },
          ].map((item) => (
            <div
              key={item.num}
              className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 backdrop-blur-sm"
            >
              <span className="block font-mono text-[11px] font-semibold text-amber-400">
                PASO {item.num}
              </span>
              <span className="block text-xs sm:text-[13px] font-medium text-slate-200 mt-0.5 leading-snug">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

