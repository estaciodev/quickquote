"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSiteConfig } from "@/components/SiteConfigProvider";
import type { VehicleIconKey } from "@/config/site.config";
import { getBrandLogo } from "@/lib/brands";
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  countCompletedSteps,
  emptyQuote,
  formatQuoteDate,
  LAST_QUOTE_STORAGE_KEY,
  todayISO,
  validateQuote,
  type QuoteData,
  type QuoteErrors,
  type StoredQuoteSubmission,
} from "@/lib/quote";
import {
  CheckIcon,
  ClockIcon,
  ServiceIcon,
  ShieldCheckIcon,
  VehicleIcon,
  WhatsAppIcon,
} from "@/components/Icons";
import WhatsAppPreview from "@/components/WhatsAppPreview";
import VehicleAnatomyFigure from "@/components/figures/vehicle/VehicleAnatomyFigure";

const TOTAL_STEPS = 5;

const STEPS = [
  { id: 1, short: "Vehículo", title: "Tipo de vehículo", subtitle: "Elige tu vehículo para verlo en pantalla" },
  { id: 2, short: "Servicios", title: "¿Qué servicio necesitas?", subtitle: "Puedes seleccionar uno o varios servicios" },
  { id: 3, short: "Marca y datos", title: "Marca y datos del vehículo", subtitle: "Toca el logo de tu marca y completa los datos" },
  { id: 4, short: "Fecha y hora", title: "¿Cuándo deseas llevarlo?", subtitle: "Confirmamos tu turno de inmediato por WhatsApp" },
  { id: 5, short: "Contacto", title: "Tus datos y envío", subtitle: "Revisa tu orden y envíala directo a WhatsApp" },
] as const;

const NEXT_LABELS: Record<number, string> = {
  1: "Siguiente: Servicios",
  2: "Siguiente: Marca y datos",
  3: "Siguiente: Fecha y hora",
  4: "Siguiente: Contacto",
};

const SERVICE_DIAG_COLOR: Record<string, string> = {
  "abc-motor": "bg-brand",
  embrague: "bg-brand",
  distribucion: "bg-brand",
  frenos: "bg-red-500",
  rectificacion: "bg-red-600",
  servofreno: "bg-red-700",
  "pre-compra": "bg-amber-500",
  "pre-rtv": "bg-indigo-600",
  escaner: "bg-brand",
  suspension: "bg-sky-600",
  llantas: "bg-blue-700",
  electricidad: "bg-amber-500",
  aire: "bg-cyan-500",
  pintura: "bg-violet-500",
  lavado: "bg-sky-400",
  otro: "bg-slate-600",
};

const inputCls =
  "w-full rounded-xl border bg-slate-50/70 focus:bg-white px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:ring-2 focus:ring-brand/25 focus:border-brand";

function Field({
  label,
  error,
  optional,
  children,
}: {
  label: string;
  error?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1">
        <span>{label}</span>
        {optional && <span className="text-slate-400 font-normal text-[11px]">Opcional</span>}
      </span>
      {children}
      {error && (
        <span role="alert" className="block mt-1 text-[11px] font-medium text-red-600">
          {error}
        </span>
      )}
    </label>
  );
}

function PreviewTabs({
  activeTab,
  onSelect,
  brandLogo,
  brandName,
  plate,
  vehicleIcon,
  sharp = false,
}: {
  activeTab: "anatomy" | "whatsapp";
  onSelect: (tab: "anatomy" | "whatsapp") => void;
  brandLogo: string | null;
  brandName: string;
  plate: string;
  vehicleIcon: VehicleIconKey;
  sharp?: boolean;
}) {
  return (
    <div
      role="tablist"
      aria-label="Vista del vehículo o WhatsApp"
      className={`shrink-0 flex items-stretch justify-between border-b border-slate-200 px-2 pt-1.5 gap-2 ${
        sharp ? "bg-[#fafafa]" : "bg-slate-50/90"
      }`}
    >
      <div className="flex items-stretch gap-1">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "anatomy"}
          onClick={() => onSelect("anatomy")}
          className={`relative -mb-px inline-flex items-center gap-1.5 rounded-t-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer border border-b-0 ${
            sharp ? "uppercase tracking-wider text-[11px]" : ""
          } ${
            activeTab === "anatomy"
              ? "bg-white text-brand-dark border-slate-200 shadow-[0_-1px_3px_rgba(15,23,42,0.04)]"
              : "bg-transparent text-slate-500 border-transparent hover:text-slate-800 hover:bg-white/50"
          }`}
        >
          <VehicleIcon
            type={vehicleIcon}
            className={`h-3.5 w-5 ${activeTab === "anatomy" ? "text-brand" : "text-slate-400"}`}
          />
          <span>Auto</span>
          {activeTab === "anatomy" && (
            <span
              className={`absolute bottom-0 h-[2px] bg-brand ${
                sharp ? "inset-x-0" : "inset-x-2 rounded-full"
              }`}
              aria-hidden="true"
            />
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "whatsapp"}
          onClick={() => onSelect("whatsapp")}
          className={`relative -mb-px inline-flex items-center gap-1.5 rounded-t-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer border border-b-0 ${
            sharp ? "uppercase tracking-wider text-[11px]" : ""
          } ${
            activeTab === "whatsapp"
              ? "bg-white text-emerald-700 border-slate-200 shadow-[0_-1px_3px_rgba(15,23,42,0.04)]"
              : "bg-transparent text-slate-500 border-transparent hover:text-slate-800 hover:bg-white/50"
          }`}
        >
          <WhatsAppIcon
            className={`h-3.5 w-3.5 ${activeTab === "whatsapp" ? "text-emerald-600" : "text-slate-400"}`}
          />
          <span>WhatsApp</span>
          {activeTab === "whatsapp" && (
            <span
              className={`absolute bottom-0 h-[2px] bg-emerald-600 ${
                sharp ? "inset-x-0" : "inset-x-2 rounded-full"
              }`}
              aria-hidden="true"
            />
          )}
        </button>
      </div>

      {/* Logo real de marca o placa discretos en el extremo derecho de la barra de pestañas */}
      <div className="flex items-center gap-1.5 pb-1.5 pr-1 min-w-0">
        {brandLogo && (
          <span className="h-6 px-1.5 rounded-md bg-white border border-slate-200/80 flex items-center justify-center shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={brandLogo}
              alt={brandName}
              className="max-h-4 max-w-[44px] w-auto object-contain"
            />
          </span>
        )}
        {plate && (
          <span className="font-mono text-[10px] font-bold bg-slate-900 text-amber-300 px-1.5 py-0.5 rounded shrink-0">
            {plate}
          </span>
        )}
      </div>
    </div>
  );
}

export default function QuoteForm() {
  const router = useRouter();
  const config = useSiteConfig();

  const [step, setStep] = useState<number>(1);
  const [q, setQ] = useState<QuoteData>(emptyQuote);
  const [errors, setErrors] = useState<QuoteErrors>({});
  const [hoveredVehicle, setHoveredVehicle] = useState<VehicleIconKey | null>(null);
  const [previewTab, setPreviewTab] = useState<"anatomy" | "whatsapp">("anatomy");

  const [dateBounds, setDateBounds] = useState<{
    today: string;
    tomorrow: string;
    inTwoDays: string;
    minDate: string;
  } | null>(null);

  useEffect(() => {
    setDateBounds({
      today: todayISO(0),
      tomorrow: todayISO(1),
      inTwoDays: todayISO(2),
      minDate: todayISO(config.minDaysAhead),
    });
  }, [config.minDaysAhead]);

  // Preload real brand logo images on mount so Step 3 opens instantaneously
  useEffect(() => {
    for (const brand of config.popularBrands) {
      const src = getBrandLogo(brand);
      if (src) {
        const img = new window.Image();
        img.src = src;
      }
    }
  }, [config.popularBrands]);

  const minDate = dateBounds?.minDate ?? "";

  const completedSteps = countCompletedSteps(q);
  const progressPct = Math.round((completedSteps / TOTAL_STEPS) * 100);
  const barWidthPct = Math.max(progressPct, Math.round((step / TOTAL_STEPS) * 100 * 0.25));

  const stepDone = useMemo<Record<number, boolean>>(
    () => ({
      1: Boolean(q.vehicleType),
      2: q.services.length > 0,
      3: Boolean(q.brand.trim() || q.model.trim() || q.year.trim() || q.plate.trim() || q.details.trim()),
      4: Boolean(q.date),
      5: q.name.trim().length >= 2 && q.phone.replace(/\D/g, "").length >= 7,
    }),
    [q],
  );

  const update = <K extends keyof QuoteData>(key: K, value: QuoteData[K]) => {
    setQ((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  const toggleService = (id: string) => {
    setQ((prev) => {
      const has = prev.services.includes(id);
      const next = config.allowMultipleServices
        ? has
          ? prev.services.filter((s) => s !== id)
          : [...prev.services, id]
        : has
        ? []
        : [id];
      return { ...prev, services: next };
    });
    setErrors((prev) => {
      if (!prev.services) return prev;
      const copy = { ...prev };
      delete copy.services;
      return copy;
    });
  };

  const border = (k: keyof QuoteData) =>
    errors[k] ? "border-red-400 bg-red-50/40" : "border-slate-200 hover:border-slate-300";

  const selectedVehicle = config.vehicleTypes.find((v) => v.id === q.vehicleType);
  const selectedBrandLogo = getBrandLogo(q.brand);
  const selectedServicesList = config.services.filter((s) => q.services.includes(s.id));
  const selectedSlot = config.timeSlots.find((t) => t.id === q.timeSlot);
  const plateClean = q.plate.trim().toUpperCase();
  const activeVehicleIcon = (hoveredVehicle || selectedVehicle?.icon || "auto") as VehicleIconKey;

  const validateCurrentStep = (targetStep: number): boolean => {
    const allErrs = validateQuote(q, config);
    const stepErrs: QuoteErrors = {};

    if (targetStep === 1 && allErrs.vehicleType) stepErrs.vehicleType = allErrs.vehicleType;
    if (targetStep === 2 && allErrs.services) stepErrs.services = allErrs.services;
    if (targetStep === 3) {
      if (allErrs.year) stepErrs.year = allErrs.year;
      if (allErrs.plate) stepErrs.plate = allErrs.plate;
      if (allErrs.details) stepErrs.details = allErrs.details;
    }
    if (targetStep === 4 && allErrs.date) stepErrs.date = allErrs.date;
    if (targetStep === 5) {
      if (allErrs.name) stepErrs.name = allErrs.name;
      if (allErrs.phone) stepErrs.phone = allErrs.phone;
    }

    if (Object.keys(stepErrs).length > 0) {
      setErrors((prev) => ({ ...prev, ...stepErrs }));
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep(step)) return;
    if (step < TOTAL_STEPS) setStep((s) => s + 1);
  };

  const handlePrev = () => {
    if (step > 1) setStep((s) => s - 1);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < TOTAL_STEPS) {
      handleNext();
      return;
    }

    const errs = validateQuote(q, config);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      if (errs.vehicleType) setStep(1);
      else if (errs.services) setStep(2);
      else if (errs.year || errs.plate || errs.details) setStep(3);
      else if (errs.date) setStep(4);
      else setStep(5);
      return;
    }

    const whatsappUrl = buildWhatsAppUrl(q, config);
    const message = buildWhatsAppMessage(q, config);

    const homePath = config.homePath || "/";
    const confirmPath = homePath !== "/" ? `${homePath}/confirmacion` : "/confirmacion";

    try {
      const record: StoredQuoteSubmission = {
        whatsappUrl,
        message,
        businessName: config.businessName,
        phone: config.contact.phone,
        mapsUrl: config.contact.mapsUrl,
        address: config.contact.address,
        customerName: q.name.trim(),
        returnPath: homePath,
        createdAt: new Date().toISOString(),
      };
      sessionStorage.setItem(LAST_QUOTE_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignore strict private mode storage error
    }

    window.open(whatsappUrl, "_blank", "noopener");
    router.push(confirmPath);
  };

  const quickDates = dateBounds
    ? [
        { label: "Hoy", iso: dateBounds.today, disabled: dateBounds.today < dateBounds.minDate },
        { label: "Mañana", iso: dateBounds.tomorrow, disabled: dateBounds.tomorrow < dateBounds.minDate },
        { label: "Pasado mañana", iso: dateBounds.inTwoDays, disabled: dateBounds.inTwoDays < dateBounds.minDate },
      ].filter((d) => !d.disabled)
    : [];

  const activeStepMeta = STEPS[step - 1]!;
  const brandModelHeading = [q.brand.trim(), q.model.trim(), q.year.trim()].filter(Boolean).join(" ");
  const isSharp = config.uiStyle === "sharp";

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-2.5 lg:overflow-hidden">
      {/* ============================================================
          1. BARRA SUPERIOR COMPACTA: FLECHA ATRÁS + PROGRESSBAR + FLECHA SIGUIENTE
      ============================================================ */}
      <nav
        aria-label="Progreso de la cotización"
        className="shrink-0 bg-white rounded-2xl border border-slate-200/90 px-2.5 py-2 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex items-center gap-2.5"
      >
        <button
          type="button"
          onClick={handlePrev}
          disabled={step === 1}
          aria-label="Paso anterior"
          title="Paso anterior"
          className="h-8 w-8 shrink-0 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 grid place-items-center transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
            <path d="M12.5 4.5 7 10l5.5 5.5" />
          </svg>
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 text-[11px] mb-1 leading-none">
            <span className="font-bold text-slate-700 truncate">
              <span className="font-mono text-brand-dark mr-1.5">
                {step}/{TOTAL_STEPS}
              </span>
              {activeStepMeta.short}
            </span>
            <span className="font-mono font-bold text-slate-600 shrink-0">{progressPct}%</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Progreso: ${progressPct}%`}
            className="h-2 w-full rounded-full bg-slate-100 overflow-hidden"
          >
            <div
              className={`h-full transition-all duration-300 ease-out ${
                config.uiStyle === "sharp"
                  ? "bg-brand"
                  : "rounded-full bg-gradient-to-r from-brand to-emerald-500"
              }`}
              style={{ width: `${barWidthPct}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleNext}
          disabled={step === TOTAL_STEPS}
          aria-label="Siguiente paso"
          title="Siguiente paso"
          className="h-8 w-8 shrink-0 rounded-xl border border-slate-200 bg-brand text-white hover:bg-brand-dark grid place-items-center transition cursor-pointer disabled:opacity-35 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
            <path d="M7.5 4.5 13 10l-5.5 5.5" />
          </svg>
        </button>
      </nav>

      {/* ============================================================
          2. VISTA MÓVIL CON PESTAÑAS [ Auto | WhatsApp ]
      ============================================================ */}
      <div
        className={`lg:hidden shrink-0 bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col ${
          isSharp ? "border-t-[3px] border-t-brand" : ""
        }`}
      >
        <PreviewTabs
          activeTab={previewTab}
          onSelect={setPreviewTab}
          brandLogo={selectedBrandLogo}
          brandName={q.brand}
          plate={plateClean}
          vehicleIcon={activeVehicleIcon}
          sharp={isSharp}
        />

        {previewTab === "whatsapp" ? (
          <div className="max-h-44 overflow-y-auto p-2">
            <WhatsAppPreview quote={q} config={config} compact />
          </div>
        ) : (
          <div className="h-36 sm:h-48">
            <VehicleAnatomyFigure quote={q} hoveredVehicle={hoveredVehicle} compact />
          </div>
        )}
      </div>

      {/* ============================================================
          3. COCKPIT PRINCIPAL 2 COLUMNAS (Misma pantalla, cero scroll)
      ============================================================ */}
      <div className="flex-1 min-h-0 grid lg:grid-cols-[1.06fr_0.94fr] gap-3">
        {/* COLUMNA IZQUIERDA: TARJETA DE ENCUESTA */}
        <form
          id="quote-form"
          onSubmit={onSubmit}
          noValidate
          className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)] flex flex-col min-h-0 overflow-hidden"
        >
          {/* Cabecera compacta del paso activo */}
          <div
            className={`shrink-0 px-4 sm:px-5 py-2.5 border-b border-slate-100 flex items-center justify-between gap-3 ${
              config.uiStyle === "sharp"
                ? "bg-white border-t-[3px] border-t-brand"
                : "bg-gradient-to-r from-slate-50/80 to-white"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`h-7 w-7 shrink-0 rounded-lg font-mono text-xs font-bold grid place-items-center transition-colors ${
                  stepDone[step] ? "bg-emerald-600 text-white" : "bg-slate-900 text-white"
                }`}
              >
                {stepDone[step] ? <CheckIcon className="h-3.5 w-3.5" /> : `0${step}`}
              </span>
              <div className="min-w-0">
                <h1 className="font-extrabold text-[15px] sm:text-base text-slate-900 leading-tight truncate">
                  {activeStepMeta.title}
                </h1>
                <p className="text-[11.5px] text-slate-500 truncate">{activeStepMeta.subtitle}</p>
              </div>
            </div>

            {step === 2 && q.services.length > 0 && (
              <span
                className={`shrink-0 bg-brand/12 text-brand-dark font-bold text-xs px-2.5 py-0.5 ${
                  config.uiStyle === "sharp" ? "border border-brand/30 uppercase tracking-wide text-[11px]" : "rounded-full"
                }`}
              >
                {q.services.length} {q.services.length === 1 ? "elegido" : "elegidos"}
              </span>
            )}
            {step === 3 && selectedBrandLogo && (
              <div className="shrink-0 hidden sm:flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 py-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={selectedBrandLogo} alt={q.brand} className="h-4 w-auto max-w-[48px] object-contain" />
                <span className="text-[11px] font-bold text-slate-800">{q.brand}</span>
              </div>
            )}
          </div>

          {/* Cuerpo del paso activo: sin espacios muertos arriba ni abajo */}
          <div
            key={step}
            className="flex-1 min-h-0 px-3.5 sm:px-4 py-3 flex flex-col overflow-y-auto animate-step-in"
          >
            {/* ---------------- PASO 1: TIPO DE VEHÍCULO ---------------- */}
            {step === 1 && (
              <div className="flex-1 flex flex-col gap-2.5">
                <div
                  className={`flex-1 grid gap-2.5 auto-rows-fr ${
                    config.vehicleTypes.length === 4 ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-3"
                  }`}
                >
                  {config.vehicleTypes.map((v, idx) => {
                    const active = q.vehicleType === v.id;
                    const isLastSingle =
                      config.vehicleTypes.length % 2 === 1 && idx === config.vehicleTypes.length - 1;
                    return (
                      <button
                        type="button"
                        key={v.id}
                        aria-pressed={active}
                        onMouseEnter={() => setHoveredVehicle(v.icon)}
                        onMouseLeave={() => setHoveredVehicle(null)}
                        onFocus={() => setHoveredVehicle(v.icon)}
                        onBlur={() => setHoveredVehicle(null)}
                        onClick={() => update("vehicleType", v.id)}
                        className={`relative rounded-xl border-2 px-3 py-3 flex flex-col items-center justify-center text-center gap-2 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                          isLastSingle ? "col-span-2 sm:col-span-1" : ""
                        } ${
                          active
                            ? "border-brand bg-brand/[0.07] text-brand-dark shadow-sm ring-2 ring-brand/15"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50/80"
                        }`}
                      >
                        {active && (
                          <span
                            className={`absolute top-2.5 right-2.5 h-5 w-5 ${
                              isSharp ? "rounded-none" : "rounded-full"
                            } bg-brand text-white grid place-items-center shadow-xs`}
                          >
                            <CheckIcon className="h-3 w-3" />
                          </span>
                        )}
                        <span
                          className={`h-11 w-14 rounded-xl grid place-items-center transition-colors ${
                            active ? "bg-brand/12 text-brand" : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          <VehicleIcon type={v.icon} className="h-7 w-10" />
                        </span>
                        <div>
                          <span className="block text-sm font-bold leading-tight">{v.label}</span>
                          <span className="block text-[11px] text-slate-500 mt-0.5 leading-tight">
                            {v.subtitle}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {errors.vehicleType && (
                  <p role="alert" className="shrink-0 text-xs font-semibold text-red-600 flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-red-600 shrink-0" />
                    {errors.vehicleType}
                  </p>
                )}
              </div>
            )}

            {/* ---------------- PASO 2: SERVICIOS (COMPACTO, SIN ESPACIO VACÍO, + LAVADO EXPRESS) ---------------- */}
            {step === 2 && (
              <div className="flex-1 flex flex-col gap-1.5">
                <div className="flex-1 grid grid-cols-2 gap-1.5 sm:gap-2 sm:auto-rows-fr">
                  {config.services.map((s, idx) => {
                    const active = q.services.includes(s.id);
                    const isLastOdd =
                      config.services.length % 2 === 1 && idx === config.services.length - 1;
                    return (
                      <button
                        type="button"
                        key={s.id}
                        aria-pressed={active}
                        onClick={() => toggleService(s.id)}
                        className={`group rounded-xl border-2 px-2 py-1.5 sm:px-2.5 sm:py-1.5 flex items-center gap-1.5 sm:gap-2.5 text-left transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                          isLastOdd ? "col-span-2" : ""
                        } ${
                          active
                            ? "border-brand bg-brand/[0.06] shadow-2xs"
                            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70"
                        }`}
                      >
                        <span
                          className={`h-6.5 w-6.5 sm:h-8 sm:w-8 shrink-0 rounded-lg grid place-items-center transition-colors ${
                            active
                              ? "bg-brand text-white"
                              : "bg-slate-100 text-slate-700 group-hover:bg-slate-200/70"
                          }`}
                        >
                          <ServiceIcon type={s.icon} className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        </span>

                        <span className="flex-1 min-w-0">
                          <span className="flex items-center gap-1 sm:gap-1.5 flex-wrap sm:flex-nowrap">
                            <span className="font-bold text-[11px] sm:text-[12.5px] text-slate-900 leading-tight sm:truncate">
                              {s.label}
                            </span>
                            {s.priceHint && (
                              <span className="shrink-0 font-mono text-[9.5px] sm:text-[10px] font-semibold text-brand-dark bg-brand/10 px-1.5 py-0.5 rounded leading-none">
                                {s.priceHint}
                              </span>
                            )}
                          </span>
                          <span className="hidden sm:block text-[10.5px] text-slate-500 leading-tight mt-0.5 truncate">
                            {s.description}
                          </span>
                        </span>

                        <span
                          className={`h-4 w-4 sm:h-4.5 sm:w-4.5 shrink-0 rounded-md border-2 grid place-items-center transition-colors ${
                            active ? "bg-brand border-brand text-white" : "border-slate-300 bg-white"
                          }`}
                        >
                          {active && <CheckIcon className="h-2.5 w-2.5" />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {errors.services && (
                  <p role="alert" className="shrink-0 text-xs font-semibold text-red-600 flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-red-600 shrink-0" />
                    {errors.services}
                  </p>
                )}
              </div>
            )}

            {/* ---------------- PASO 3: MARCA (LOGOS REALES) Y DATOS ---------------- */}
            {step === 3 && (
              <div className="flex-1 flex flex-col justify-between gap-2.5">
                {config.popularBrands.length > 0 && (
                  <div>
                    <span className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                      Selecciona la marca de tu vehículo:
                    </span>
                    <div className="grid grid-cols-4 gap-2">
                      {config.popularBrands.map((brand) => {
                        const active = q.brand.toLowerCase() === brand.toLowerCase();
                        const logoSrc = getBrandLogo(brand);
                        return (
                          <button
                            type="button"
                            key={brand}
                            aria-pressed={active}
                            onClick={() => update("brand", active ? "" : brand)}
                            className={`relative rounded-xl border-2 px-1.5 py-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                              active
                                ? "border-brand bg-brand/[0.06] ring-2 ring-brand/15 shadow-xs"
                                : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70"
                            }`}
                          >
                            {active && (
                              <span
                                className={`absolute top-1 right-1 h-3.5 w-3.5 ${
                                  isSharp ? "rounded-none" : "rounded-full"
                                } bg-brand text-white grid place-items-center`}
                              >
                                <CheckIcon className="h-2 w-2" />
                              </span>
                            )}
                            <span className="h-6 sm:h-7 w-full flex items-center justify-center">
                              {logoSrc ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={logoSrc}
                                  alt={`Logo de ${brand}`}
                                  loading="eager"
                                  decoding="sync"
                                  className="max-h-6 sm:max-h-7 max-w-[70px] w-auto object-contain"
                                />
                              ) : (
                                <span className="font-bold text-xs text-slate-700">{brand}</span>
                              )}
                            </span>
                            <span
                              className={`text-[10px] font-bold leading-none ${
                                active ? "text-brand-dark" : "text-slate-600"
                              }`}
                            >
                              {brand}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <Field label="Otra marca" optional>
                    <input
                      className={`${inputCls} ${border("brand")}`}
                      value={q.brand}
                      maxLength={40}
                      placeholder="Ej. Ford"
                      onChange={(e) => update("brand", e.target.value)}
                    />
                  </Field>

                  <Field label="Modelo" optional>
                    <input
                      className={`${inputCls} ${border("model")}`}
                      value={q.model}
                      maxLength={40}
                      placeholder="Ej. Sportage"
                      onChange={(e) => update("model", e.target.value)}
                    />
                  </Field>

                  <Field label="Año" optional error={errors.year}>
                    <input
                      className={`${inputCls} font-mono ${border("year")}`}
                      inputMode="numeric"
                      maxLength={4}
                      value={q.year}
                      placeholder="2020"
                      onChange={(e) => update("year", e.target.value.replace(/\D/g, ""))}
                    />
                  </Field>

                  <Field label="Placa" optional error={errors.plate}>
                    <input
                      className={`${inputCls} font-mono uppercase ${border("plate")}`}
                      maxLength={10}
                      value={q.plate}
                      placeholder="PBA-1234"
                      onChange={(e) => update("plate", e.target.value.toUpperCase())}
                    />
                  </Field>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    aria-pressed={q.urgency === "normal"}
                    onClick={() => update("urgency", "normal")}
                    className={`rounded-xl border-2 px-3 py-2 text-left text-xs font-semibold transition cursor-pointer flex items-center gap-2 ${
                      q.urgency === "normal"
                        ? "border-brand bg-brand/[0.07] text-brand-dark"
                        : "border-slate-200 text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    <span
                      className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                        q.urgency === "normal" ? "bg-emerald-500" : "bg-slate-300"
                      }`}
                    />
                    Circula normal (puedo llevarlo)
                  </button>
                  <button
                    type="button"
                    aria-pressed={q.urgency === "urgente"}
                    onClick={() => update("urgency", "urgente")}
                    className={`rounded-xl border-2 px-3 py-2 text-left text-xs font-semibold transition cursor-pointer flex items-center gap-2 ${
                      q.urgency === "urgente"
                        ? "border-amber-500 bg-amber-50 text-amber-900"
                        : "border-slate-200 text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    <span
                      className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                        q.urgency === "urgente" ? "bg-red-500 animate-pulse" : "bg-slate-300"
                      }`}
                    />
                    Urgente / falla fuerte o no enciende
                  </button>
                </div>

                <Field
                  label="¿Qué ruido, testigo o falla notas?"
                  optional={!q.services.includes("otro")}
                  error={errors.details}
                >
                  <textarea
                    rows={2}
                    maxLength={500}
                    className={`${inputCls} ${border("details")} resize-none`}
                    value={q.details}
                    placeholder="Ej. Suena al frenar, vibra el volante o se encendió el Check Engine..."
                    onChange={(e) => update("details", e.target.value)}
                  />
                </Field>
              </div>
            )}

            {/* ---------------- PASO 4: FECHA Y HORARIO ---------------- */}
            {step === 4 && (
              <div className="flex-1 flex flex-col justify-center gap-4">
                <div>
                  <span className="block text-xs font-semibold text-slate-600 mb-2">
                    Acceso rápido o elige otra fecha:
                  </span>
                  <div className="grid grid-cols-3 gap-2.5 mb-2.5">
                    {quickDates.map((d) => {
                      const active = q.date === d.iso;
                      return (
                        <button
                          type="button"
                          key={d.iso}
                          aria-pressed={active}
                          onClick={() => update("date", d.iso)}
                          className={`rounded-xl border-2 px-3 py-3 text-center transition cursor-pointer ${
                            active
                              ? "border-brand bg-brand/[0.08] text-brand-dark font-bold shadow-2xs"
                              : "border-slate-200 bg-white text-slate-700 font-semibold hover:border-slate-300"
                          }`}
                        >
                          <span className="block text-xs sm:text-sm">{d.label}</span>
                          <span className="block font-mono text-[11px] text-slate-500 mt-0.5">
                            {d.iso.slice(5).split("-").reverse().join("/")}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <input
                    type="date"
                    min={minDate}
                    className={`${inputCls} ${border("date")} py-2`}
                    value={q.date}
                    onChange={(e) => update("date", e.target.value)}
                    aria-label="Fecha preferida"
                  />
                  {errors.date && (
                    <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600">
                      {errors.date}
                    </p>
                  )}
                  {q.date && !errors.date && (
                    <p className="mt-1.5 text-xs font-semibold text-brand-dark">
                      Fecha elegida: {formatQuoteDate(q.date, config.locale)}
                    </p>
                  )}
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-600 mb-2">
                    Horario preferido
                  </span>
                  <div className="grid grid-cols-3 gap-2.5">
                    {config.timeSlots.map((slot) => {
                      const active = q.timeSlot === slot.id;
                      return (
                        <button
                          type="button"
                          key={slot.id}
                          aria-pressed={active}
                          onClick={() => update("timeSlot", slot.id)}
                          className={`rounded-xl border-2 px-2.5 py-3 text-center transition cursor-pointer ${
                            active
                              ? "border-brand bg-brand/[0.08] text-brand-dark shadow-2xs"
                              : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                          }`}
                        >
                          <span className="block text-xs sm:text-sm font-bold leading-tight">
                            {slot.label}
                          </span>
                          <span className="block font-mono text-[10.5px] text-slate-500 mt-1">
                            {slot.sublabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ---------------- PASO 5: CONTACTO Y RESUMEN ---------------- */}
            {step === 5 && (
              <div className="flex-1 flex flex-col justify-center gap-3.5">
                <div className="grid sm:grid-cols-2 gap-3">
                  <Field label="Tu nombre" error={errors.name}>
                    <input
                      className={`${inputCls} py-2 ${border("name")}`}
                      autoComplete="name"
                      maxLength={60}
                      value={q.name}
                      placeholder="Ej. Carlos Mendoza"
                      onChange={(e) => update("name", e.target.value)}
                    />
                  </Field>
                  <Field label="WhatsApp / Celular" error={errors.phone}>
                    <input
                      type="tel"
                      className={`${inputCls} py-2 font-mono ${border("phone")}`}
                      autoComplete="tel"
                      inputMode="tel"
                      maxLength={20}
                      value={q.phone}
                      placeholder="099 123 4567"
                      onChange={(e) => update("phone", e.target.value)}
                    />
                  </Field>
                </div>

                {/* Resumen compacto de la orden */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/75 p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {selectedBrandLogo && (
                        <div className="h-8 w-11 rounded-lg bg-white border border-slate-200 grid place-items-center p-1 shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={selectedBrandLogo}
                            alt={q.brand}
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-slate-900 truncate">
                          {selectedVehicle?.label || "Vehículo por definir"}
                          {brandModelHeading ? ` · ${brandModelHeading}` : ""}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {q.date
                            ? `${formatQuoteDate(q.date, config.locale)}${selectedSlot ? ` · ${selectedSlot.label}` : ""}`
                            : "Fecha por definir"}
                        </p>
                      </div>
                    </div>
                    {plateClean && (
                      <span className="font-mono text-[11px] font-bold bg-slate-900 text-amber-300 px-2 py-0.5 rounded-md shrink-0">
                        {plateClean}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {selectedServicesList.map((s) => (
                      <span
                        key={s.id}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700"
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${SERVICE_DIAG_COLOR[s.id] ?? "bg-brand"}`}
                        />
                        {s.label}
                      </span>
                    ))}
                    {q.urgency === "urgente" && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-100 border border-amber-300 px-2 py-1 text-[11px] font-bold text-amber-900">
                        Prioridad urgente
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 px-0.5">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheckIcon className="h-4 w-4 text-emerald-600 shrink-0" />
                    No guardamos tus datos · Tu orden se abre lista en WhatsApp
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Barra inferior de acción principal */}
          <div className="shrink-0 px-4 sm:px-5 py-2.5 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between gap-3">
            {step > 1 ? (
              <button
                type="button"
                onClick={handlePrev}
                className="rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-semibold text-xs sm:text-sm px-3.5 py-2 transition cursor-pointer"
              >
                ← Anterior
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-500 font-medium">
                <ClockIcon className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                {config.contact.responseTime}
              </span>
            )}

            {step < TOTAL_STEPS ? (
              <button
                type="button"
                onClick={handleNext}
                className="jd-cta-btn rounded-xl bg-brand hover:bg-brand-dark active:scale-[.99] text-white font-bold text-xs sm:text-sm px-4 sm:px-5 py-2 shadow-sm transition inline-flex items-center gap-2 cursor-pointer"
              >
                <span>{NEXT_LABELS[step]}</span>
                <span aria-hidden="true">→</span>
              </button>
            ) : (
              <button
                type="submit"
                className="jd-cta-wa rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[.99] text-white font-bold text-xs sm:text-sm px-4 sm:px-6 py-2 shadow-md shadow-emerald-900/15 transition inline-flex items-center gap-2 cursor-pointer"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>Enviar cotización por WhatsApp</span>
              </button>
            )}
          </div>
        </form>

        {/* ============================================================
            COLUMNA DERECHA (ESCRITORIO): TARJETA CON PESTAÑAS [ Auto | WhatsApp ]
        ============================================================ */}
        <aside
          className={`hidden lg:flex flex-col min-h-0 bg-white rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)] overflow-hidden ${
            isSharp ? "border-t-[3px] border-t-brand" : ""
          }`}
        >
          <PreviewTabs
            activeTab={previewTab}
            onSelect={setPreviewTab}
            brandLogo={selectedBrandLogo}
            brandName={q.brand}
            plate={plateClean}
            vehicleIcon={activeVehicleIcon}
            sharp={isSharp}
          />

          <div className="flex-1 min-h-0 flex flex-col">
            {previewTab === "anatomy" ? (
              <VehicleAnatomyFigure quote={q} hoveredVehicle={hoveredVehicle} />
            ) : (
              <div className="flex-1 min-h-0 overflow-y-auto p-4 flex flex-col justify-center bg-slate-50/40">
                <WhatsAppPreview quote={q} config={config} />
              </div>
            )}
          </div>

          {selectedServicesList.length > 0 && (
            <div className="shrink-0 border-t border-slate-100 bg-slate-50/70 px-3.5 py-2 flex items-center gap-1.5 flex-wrap">
              {selectedServicesList.slice(0, 4).map((s) => (
                <span
                  key={s.id}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700"
                >
                  <span
                    className={`h-2 w-2 rounded-full shrink-0 ${SERVICE_DIAG_COLOR[s.id] ?? "bg-brand"}`}
                  />
                  {s.label}
                </span>
              ))}
              {selectedServicesList.length > 4 && (
                <span className="font-mono text-[10.5px] font-bold text-brand px-1">
                  +{selectedServicesList.length - 4} más
                </span>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
