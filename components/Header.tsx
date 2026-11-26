"use client";

import Link from "next/link";
import { useSiteConfig } from "@/components/SiteConfigProvider";
import { ClockIcon, PhoneIcon, ShieldCheckIcon, StarIcon, WhatsAppIcon } from "@/components/Icons";

export default function Header({ compact = false }: { compact?: boolean }) {
  const config = useSiteConfig();

  const initials = config.businessName
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="shrink-0 sticky top-0 z-30 bg-slate-950/95 backdrop-blur-md border-b border-white/10 text-white">
      <div
        className={`max-w-7xl mx-auto px-3 sm:px-5 flex items-center justify-between gap-3 ${
          compact ? "h-13" : "h-16"
        }`}
      >
        <Link
          href="/"
          className="flex items-center gap-2.5 min-w-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-xl"
        >
          {config.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={config.logo}
              alt={config.businessName}
              className={`${compact ? "h-8 w-8 rounded-lg" : "h-10 w-10 rounded-xl"} shrink-0 object-contain ring-1 ring-white/15`}
            />
          ) : (
            <span
              className={`${
                compact ? "h-8 w-8 rounded-lg text-xs" : "h-10 w-10 rounded-xl text-sm"
              } shrink-0 bg-brand text-white grid place-items-center font-extrabold tracking-wide ring-1 ring-white/20 shadow-sm`}
            >
              {initials}
            </span>
          )}
          <div className="min-w-0">
            <span className="block font-bold text-sm sm:text-base tracking-tight leading-tight truncate group-hover:text-white/90 transition">
              {config.businessName}
            </span>
            <span className="flex items-center gap-1.5 text-[11px] text-slate-400 truncate">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
              <span className="truncate">{config.contact.sector}</span>
            </span>
          </div>
        </Link>

        {/* Compact inline trust & speed ribbon on desktop when in single-screen survey mode */}
        {compact && (
          <div className="hidden xl:flex items-center gap-3 text-xs text-slate-300 bg-white/[0.04] border border-white/10 rounded-full px-3.5 py-1">
            {config.trust && (
              <>
                <span className="inline-flex items-center gap-1 font-semibold text-white">
                  <StarIcon className="h-3.5 w-3.5 text-amber-400" />
                  {config.trust.rating}
                  <span className="text-slate-400 font-normal">(+{config.trust.reviewCount})</span>
                </span>
                <span className="text-slate-700" aria-hidden="true">•</span>
                <span className="inline-flex items-center gap-1 text-slate-300">
                  <ShieldCheckIcon className="h-3.5 w-3.5 text-emerald-400" />
                  +{config.trust.yearsExperience} años
                </span>
              </>
            )}
            {config.contact.responseTime && (
              <>
                <span className="text-slate-700" aria-hidden="true">•</span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-amber-300">
                  <ClockIcon className="h-3.5 w-3.5" />
                  {config.contact.responseTime}
                </span>
              </>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={`tel:${config.contact.phone.replace(/\s/g, "")}`}
            aria-label={`Llamar a ${config.businessName} al ${config.contact.phone}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <PhoneIcon className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            <span className="hidden sm:inline font-mono text-[11px]">{config.contact.phone}</span>
            <span className="sm:hidden">Llamar</span>
          </a>

          <a
            href={`https://wa.me/${config.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Escribir directo por WhatsApp"
            className="hidden md:inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-white transition shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <WhatsAppIcon className="h-3.5 w-3.5" />
            WhatsApp
          </a>
        </div>
      </div>
    </header>
  );
}
