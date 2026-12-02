"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSiteConfig } from "@/components/SiteConfigProvider";
import { LAST_QUOTE_STORAGE_KEY, type StoredQuoteSubmission } from "@/lib/quote";
import {
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  MapPinIcon,
  PhoneIcon,
  WhatsAppIcon,
} from "@/components/Icons";

export default function ConfirmationView() {
  const config = useSiteConfig();
  const [saved, setSaved] = useState<StoredQuoteSubmission | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(LAST_QUOTE_STORAGE_KEY);
      if (raw) setSaved(JSON.parse(raw) as StoredQuoteSubmission);
    } catch {
      // ignore storage errors
    }
  }, []);

  const businessName = saved?.businessName || config.businessName;
  const phone = saved?.phone || config.contact.phone;
  const whatsappUrl = saved?.whatsappUrl || `https://wa.me/${config.whatsappNumber}`;
  const mapsUrl = saved?.mapsUrl || config.contact.mapsUrl;
  const address = saved?.address || config.contact.address;
  const returnPath = saved?.returnPath || config.homePath || "/";

  const handleCopy = async () => {
    if (!saved?.message) return;
    try {
      await navigator.clipboard.writeText(saved.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12 animate-fade-up">
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div
          style={
            config.headerTheme === "forest"
              ? { background: "linear-gradient(72deg, #004917, #00180A)" }
              : undefined
          }
          className={`${
            config.headerTheme === "navy"
              ? "bg-[#0B2154] border-b-[3px] border-brand"
              : config.headerTheme === "forest"
              ? "border-b-[3px] border-[#F26328]"
              : config.uiStyle === "sharp"
              ? "bg-[#1a1a1a] border-b-[3px] border-brand"
              : "bg-slate-950"
          } text-white px-6 py-8 text-center relative overflow-hidden`}
        >
          <div className="hero-grid absolute inset-0 opacity-60 pointer-events-none" aria-hidden="true" />
          <div className="relative">
            <div className="mx-auto h-16 w-16 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-400 grid place-items-center mb-4">
              <CheckIcon className="h-8 w-8" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              ¡Tu cotización está lista!
            </h1>
            <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-md mx-auto">
              Se abrió WhatsApp con tu orden preparada. Solo presiona{" "}
              <strong className="text-white">“Enviar”</strong> en WhatsApp para que{" "}
              <strong className="text-amber-300">{businessName}</strong> te responda de inmediato.
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="jd-cta-wa flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3.5 px-4 shadow-sm transition inline-flex items-center justify-center gap-2"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Abrir WhatsApp con mi cotización
            </a>

            {saved?.message && (
              <button
                type="button"
                onClick={handleCopy}
                className="jd-cta-outline rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 font-semibold text-sm py-3.5 px-4 transition inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {copied ? (
                  <>
                    <CheckIcon className="h-4 w-4 text-emerald-600" />
                    ¡Copiado!
                  </>
                ) : (
                  <>
                    <CopyIcon className="h-4 w-4 text-slate-600" />
                    Copiar texto
                  </>
                )}
              </button>
            )}
          </div>

          {saved?.message && (
            <div className="rounded-2xl border border-slate-200 overflow-hidden">
              <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600 uppercase tracking-wide">
                  Resumen de tu solicitud
                </span>
                <span className="font-mono text-[11px] text-emerald-700 font-semibold">
                  Listo para enviar
                </span>
              </div>
              <pre className="p-4 text-xs sm:text-[13px] text-slate-700 font-sans whitespace-pre-wrap leading-relaxed bg-white">
                {saved.message}
              </pre>
            </div>
          )}

          <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 text-sm space-y-2.5">
            <p className="font-bold text-slate-900 text-xs uppercase tracking-wider">
              ¿Prefieres llamar o ir directo al taller?
            </p>
            <div className="flex flex-wrap gap-3 pt-0.5">
              <a
                href={`tel:${phone.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-1.5 text-brand font-semibold hover:text-brand-dark transition font-mono text-xs sm:text-sm"
              >
                <PhoneIcon className="h-4 w-4" />
                {phone}
              </a>
              {mapsUrl && (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-700 font-semibold hover:text-brand transition text-xs sm:text-sm"
                >
                  <MapPinIcon className="h-4 w-4 text-amber-500" />
                  Ver en Google Maps
                  <ExternalLinkIcon className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
            {address && <p className="text-xs text-slate-500">{address}</p>}
          </div>

          <div className="pt-1 text-center">
            <Link
              href={returnPath}
              className={`inline-flex items-center justify-center rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm px-6 py-3 transition ${
                config.uiStyle === "sharp" ? "uppercase tracking-wider text-xs font-bold bg-[#1a1a1a] hover:bg-neutral-800" : ""
              }`}
            >
              Hacer otra cotización
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

