"use client";

import { useSiteConfig } from "@/components/SiteConfigProvider";
import { ClockIcon, ExternalLinkIcon, MapPinIcon, PhoneIcon, ShieldCheckIcon } from "@/components/Icons";

export default function Footer({ compact = false }: { compact?: boolean }) {
  const config = useSiteConfig();
  const c = config.contact;
  const isCustomBrand = config.headerTheme === "light" || config.headerTheme === "carbon";
  const isForest = config.headerTheme === "forest";
  const isNavy = config.headerTheme === "navy";
  const accentIconCls = isForest
    ? "text-[#F26328]"
    : isNavy || isCustomBrand
    ? "text-brand"
    : "text-amber-400";
  const accentLinkCls = isForest
    ? "text-[#F26328] hover:opacity-85"
    : isNavy || isCustomBrand
    ? "text-brand hover:opacity-85"
    : "text-amber-400 hover:text-amber-300";

  if (compact) {
    return (
      <footer
        className={`shrink-0 hidden lg:block border-t ${
          isNavy
            ? "bg-[#0B2154] text-slate-200 border-[#17357a]"
            : isForest
            ? "bg-[#00180A] text-emerald-100/80 border-emerald-950"
            : isCustomBrand
            ? "bg-[#1a1a1a] text-neutral-300 border-neutral-800"
            : "bg-slate-950 text-slate-400 border-slate-800/80"
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 h-8 flex items-center justify-between gap-4 text-[11px]">
          <div className="flex items-center gap-3 min-w-0 truncate">
            <span className="inline-flex items-center gap-1 text-emerald-400 font-medium shrink-0">
              <ShieldCheckIcon className="h-3.5 w-3.5" />
              Cotización gratis y sin compromiso
            </span>
            {c.address && (
              <>
                <span className="text-neutral-700">·</span>
                <span className="inline-flex items-center gap-1 truncate">
                  <MapPinIcon
                    className={`h-3 w-3 shrink-0 ${
                      isForest ? "text-[#F26328]" : isCustomBrand ? "text-brand" : "text-amber-400"
                    }`}
                  />
                  <span className="truncate">{c.address}</span>
                </span>
              </>
            )}
            {c.hours && (
              <>
                <span className="text-neutral-700 hidden xl:inline">·</span>
                <span className="hidden xl:inline-flex items-center gap-1 shrink-0">
                  <ClockIcon
                    className={`h-3 w-3 ${
                      isForest ? "text-[#F26328]" : isCustomBrand ? "text-brand" : "text-amber-400"
                    }`}
                  />
                  {c.hours}
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {c.mapsUrl && (
              <a
                href={c.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1 font-semibold transition ${
                  isForest
                    ? "text-[#F26328] hover:opacity-85"
                    : isCustomBrand
                    ? "text-brand hover:opacity-85"
                    : "text-amber-400 hover:text-amber-300"
                }`}
              >
                Google Maps
                <ExternalLinkIcon className="h-3 w-3" />
              </a>
            )}
            <span className="font-mono text-[10px] text-neutral-500" suppressHydrationWarning>
              © {new Date().getFullYear()} {config.businessName}
            </span>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer
      className={`${
        isNavy
          ? "bg-[#0B2154] border-[#17357a]"
          : isForest
          ? "bg-[#00180A] border-emerald-950"
          : isCustomBrand
          ? "bg-[#1a1a1a] border-neutral-800"
          : "bg-slate-950 border-slate-800"
      } text-slate-300 border-t mt-12`}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 pb-8 border-b border-white/10">
          <div className="space-y-2.5">
            <p className="font-bold text-white text-base tracking-tight">{config.businessName}</p>
            <p className="text-sm text-slate-400 leading-relaxed">{config.tagline}</p>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 pt-1">
              <ShieldCheckIcon className="h-4 w-4 shrink-0" />
              <span>Cotización sin costo ni compromiso</span>
            </div>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Ubicación y horario</p>
            {c.address && (
              <p className="flex items-start gap-2.5 text-slate-300">
                <MapPinIcon className={`h-4 w-4 shrink-0 mt-0.5 ${accentIconCls}`} />
                <span>{c.address}</span>
              </p>
            )}
            {c.hours && (
              <p className="flex items-start gap-2.5 text-slate-300">
                <ClockIcon className={`h-4 w-4 shrink-0 mt-0.5 ${accentIconCls}`} />
                <span>{c.hours}</span>
              </p>
            )}
            {c.mapsUrl && (
              <a
                href={c.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 text-xs font-semibold transition pt-1 ${accentLinkCls}`}
              >
                Ver ubicación en Google Maps
                <ExternalLinkIcon className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Contacto directo</p>
            {c.phone && (
              <p>
                <a
                  href={`tel:${c.phone.replace(/\s/g, "")}`}
                  className="inline-flex items-center gap-2.5 text-slate-200 hover:text-white transition font-mono text-sm"
                >
                  <PhoneIcon className={`h-4 w-4 shrink-0 ${accentIconCls}`} />
                  {c.phone}
                </a>
              </p>
            )}
            {c.email && (
              <p className="text-slate-400">
                <a href={`mailto:${c.email}`} className="hover:text-white transition">
                  {c.email}
                </a>
              </p>
            )}
            {c.responseTime && (
              <p className="text-xs text-emerald-400/90 font-medium pt-1">{c.responseTime}</p>
            )}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <p>No almacenamos tus datos personales: tu solicitud se abre directamente en tu WhatsApp.</p>
          <p className="font-mono text-[11px] text-slate-500" suppressHydrationWarning>
            © {new Date().getFullYear()} {config.businessName}
          </p>
        </div>
      </div>
    </footer>
  );
}
