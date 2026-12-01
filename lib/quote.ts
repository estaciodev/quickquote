import { siteConfig, type SiteConfig } from "@/config/site.config";

export type UrgencyLevel = "normal" | "urgente";

export type QuoteData = {
  vehicleType: string;
  services: string[];
  brand: string;
  model: string;
  year: string;
  plate: string;
  details: string;
  date: string;
  timeSlot: string;
  urgency: UrgencyLevel;
  name: string;
  phone: string;
};

export type QuoteErrors = Partial<Record<keyof QuoteData, string>>;

export const LAST_QUOTE_STORAGE_KEY = "quickquote:last-submission";

export type StoredQuoteSubmission = {
  whatsappUrl: string;
  message: string;
  businessName: string;
  phone: string;
  mapsUrl: string;
  address: string;
  customerName: string;
  returnPath?: string;
  createdAt: string;
};

export const emptyQuote: QuoteData = {
  vehicleType: "",
  services: [],
  brand: "",
  model: "",
  year: "",
  plate: "",
  details: "",
  date: "",
  timeSlot: "manana",
  urgency: "normal",
  name: "",
  phone: "",
};

export function todayISO(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const tz = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tz).toISOString().slice(0, 10);
}

export function validateQuote(q: QuoteData, config: SiteConfig = siteConfig): QuoteErrors {
  const e: QuoteErrors = {};
  if (!q.vehicleType) e.vehicleType = "Elige el tipo de vehículo para cotizar.";
  if (q.services.length === 0) e.services = "Selecciona al menos un servicio.";
  if (q.services.includes("otro") && q.details.trim().length < 5) {
    e.details = "Cuéntanos brevemente qué falla tiene o qué servicio necesitas.";
  }
  if (q.details.length > 500) e.details = "Máximo 500 caracteres.";

  const currentYear = new Date().getFullYear();
  if (q.year && (!/^\d{4}$/.test(q.year) || +q.year < 1960 || +q.year > currentYear + 1)) {
    e.year = `Ingresa un año válido entre 1960 y ${currentYear + 1}.`;
  }

  if (q.plate.trim() && q.plate.trim().length > 10) {
    e.plate = "Placa demasiado larga.";
  }

  if (!q.date) {
    e.date = "Elige cuándo deseas llevar tu vehículo.";
  } else if (q.date < todayISO(config.minDaysAhead)) {
    e.date = "La fecha no puede ser anterior a hoy.";
  }

  if (q.name.trim().length < 2) e.name = "Ingresa tu nombre para dirigirnos a ti.";
  else if (q.name.length > 60) e.name = "Nombre demasiado largo.";

  const digits = q.phone.replace(/\D/g, "");
  if (!/^[+\d\s().-]+$/.test(q.phone.trim()) || digits.length < 7 || digits.length > 15) {
    e.phone = "Ingresa un número de WhatsApp o celular válido (ej. 099 123 4567).";
  }

  return e;
}

export function formatQuoteDate(iso: string, locale = siteConfig.locale) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const formatted = new Date(y, m - 1, d).toLocaleDateString(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function buildWhatsAppMessage(q: QuoteData, config: SiteConfig = siteConfig) {
  const vehicle = config.vehicleTypes.find((v) => v.id === q.vehicleType)?.label ?? (q.vehicleType || "Por definir");
  const serviceLabels = q.services.map((id) => config.services.find((s) => s.id === id)?.label ?? id);
  const servicesBlock =
    serviceLabels.length > 0
      ? serviceLabels.map((s) => `  • ${s}`).join("\n")
      : "  • Por definir";

  const car = [q.brand.trim(), q.model.trim(), q.year.trim() && `(${q.year.trim()})`]
    .filter(Boolean)
    .join(" ");

  const slot = config.timeSlots.find((t) => t.id === q.timeSlot);
  const scheduleLabel = q.date
    ? `${formatQuoteDate(q.date, config.locale)}${slot ? ` · ${slot.label} (${slot.sublabel})` : ""}`
    : "Por coordinar";

  const lines: (string | false)[] = [
    `Hola *${config.businessName}*, solicito una cotización:`,
    "",
    `▸ *Vehículo:* ${vehicle}`,
    car ? `▸ *Marca / Modelo:* ${car}` : false,
    q.plate.trim() ? `▸ *Placa:* ${q.plate.trim().toUpperCase()}` : false,
    `▸ *Servicios:*\n${servicesBlock}`,
    q.urgency === "urgente" ? `▸ *Prioridad:* URGENTE — el vehículo no circula bien` : false,
    q.details.trim() ? `▸ *Detalle:* ${q.details.trim()}` : false,
    `▸ *Fecha preferida:* ${scheduleLabel}`,
    "",
    `▸ *Cliente:* ${q.name.trim() || "Por confirmar"}`,
    `▸ *Celular:* ${q.phone.trim() || "Por confirmar"}`,
  ];

  return lines.filter((line): line is string => line !== false).join("\n");
}

export function buildWhatsAppUrl(q: QuoteData, config: SiteConfig = siteConfig) {
  return `https://api.whatsapp.com/send?phone=${config.whatsappNumber}&text=${encodeURIComponent(buildWhatsAppMessage(q, config))}`;
}

export function countCompletedSteps(q: QuoteData): number {
  let completed = 0;
  if (q.vehicleType) completed += 1;
  if (q.services.length > 0) completed += 1;
  if (q.brand.trim() || q.model.trim() || q.year.trim() || q.details.trim()) completed += 1;
  if (q.date) completed += 1;
  if (q.name.trim().length >= 2 && q.phone.replace(/\D/g, "").length >= 7) completed += 1;
  return completed;
}

export function darkenHex(hex: string, amount = 22): string {
  const clean = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return "#1e40af";
  const num = parseInt(clean, 16);
  const r = Math.max(0, (num >> 16) - amount);
  const g = Math.max(0, ((num >> 8) & 0x00ff) - amount);
  const b = Math.max(0, (num & 0x0000ff) - amount);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}
