"use client";

import Link from "next/link";
import { useSiteConfig } from "@/components/SiteConfigProvider";
import { ClockIcon, ExternalLinkIcon, PhoneIcon, ShieldCheckIcon, StarIcon, WhatsAppIcon } from "@/components/Icons";

export default function Header({ compact = false }: { compact?: boolean }) {
  const config = useSiteConfig();
  const isLight = config.headerTheme === "light";
  const isSharp = config.uiStyle === "sharp";
  const isWordmark = config.logoStyle === "wordmark";
  const homeHref = config.homePath || "/";

  const initials = config.businessName
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Cabecera de 2 niveles limpia y cuadrada estilo serviciosautomotricesjd.com
  if (isLight && isSharp) {
    return (
      <header className="shrink-0 sticky top-0 z-30 bg-white border-b border-neutral-200 text-neutral-900">
        {/* Franja superior exacta estilo JD: sector + Agendamiento de citas y capacitaciones */}
        <div className="bg-[#fafafa] border-b border-neutral-200/80 text-[11px] text-neutral-500">
          <div className="max-w-7xl mx-auto px-3 sm:px-5 h-7 flex items-center justify-between gap-3">
            <span className="truncate font-medium">
              {config.contact.sector}
              <span className="hidden md:inline text-neutral-300 mx-2">|</span>
              <span className="hidden md:inline text-neutral-500">{config.contact.hours}</span>
            </span>
            <a
              href={`tel:${config.contact.phone.replace(/\s/g, "")}`}
              className="shrink-0 hover:underline transition"
            >
              <span className="hidden sm:inline">Agendamiento de citas y capacitaciones: </span>
              <span className="sm:hidden">Citas: </span>
              <strong className="font-mono font-bold text-brand">{config.contact.phone}</strong>
            </a>
          </div>
        </div>

        {/* Barra principal blanca con logo oficial y CTA rectangular naranja */}
        <div
          className={`max-w-7xl mx-auto px-3 sm:px-5 flex items-center justify-between gap-3 ${
            compact ? "h-12 sm:h-13" : "h-15"
          }`}
        >
          <Link
            href={homeHref}
            className="flex items-center gap-2.5 min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            {config.logo && isWordmark ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={config.logo}
                alt={config.businessName}
                className="h-7 sm:h-8 w-auto max-w-[185px] sm:max-w-[230px] object-contain shrink-0"
              />
            ) : (
              <span className="font-extrabold text-base text-neutral-900 truncate">
                {config.businessName}
              </span>
            )}
          </Link>

          {compact && config.highlightBadge && (
            <div className="hidden xl:flex items-center gap-2.5 text-[11.5px] font-semibold text-neutral-700">
              <span className="h-[3px] w-5 bg-brand shrink-0" aria-hidden="true" />
              <span>{config.highlightBadge}</span>
            </div>
          )}

          <div className="flex items-center gap-2 shrink-0">
            {config.websiteUrl && (
              <a
                href={config.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:text-brand border border-neutral-200 hover:border-brand bg-white transition"
              >
                Sitio web
                <ExternalLinkIcon className="h-3 w-3" />
              </a>
            )}

            <a
              href={`https://wa.me/${config.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Escribir directo por WhatsApp"
              className="inline-flex items-center gap-1.5 bg-brand hover:bg-brand-dark px-3 sm:px-4 py-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-white transition"
            >
              <WhatsAppIcon className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="shrink-0 sticky top-0 z-30 bg-slate-950/95 backdrop-blur-md border-b border-white/10 text-white">
      <div
        className={`max-w-7xl mx-auto px-3 sm:px-5 flex items-center justify-between gap-3 ${
          compact ? "h-13" : "h-16"
        }`}
      >
        <Link
          href={homeHref}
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
