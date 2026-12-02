/**
 * ============================================================
 *  QUICKQUOTE · ARCHIVO DE CONFIGURACIÓN DEL TALLER
 * ============================================================
 *  Edita SOLO este archivo para adaptar la app a cada taller.
 *  - `logo`: ruta en /public (ej. "/logo.svg") o null para usar
 *    un emblema automático con las iniciales del taller.
 *  - `whatsappNumber`: formato internacional sin "+", espacios
 *    ni guiones (Ecuador: 593 + 9 dígitos sin el 0 inicial).
 *  - `colors`: acepta colores hexadecimales (#RRGGBB).
 *  - `allowPreviewParams`: déjalo en `true` para mostrar demos
 *    personalizadas por URL (ej. ?taller=Mecánica+El+Norte&sector=La+Kennedy)
 *    y cámbialo a `false` cuando lo entregues a un cliente final.
 * ============================================================
 */

export type VehicleIconKey = "auto" | "suv" | "camioneta" | "moto" | "furgoneta";

export type ServiceIconKey =
  | "engine"
  | "brakes"
  | "scanner"
  | "inspection"
  | "suspension"
  | "tire"
  | "battery"
  | "ac"
  | "paint"
  | "wash"
  | "wrench";

export type VehicleType = {
  id: string;
  label: string;
  subtitle: string;
  icon: VehicleIconKey;
};

export type Service = {
  id: string;
  label: string;
  description: string;
  icon: ServiceIconKey;
  priceHint?: string;
  popular?: boolean;
};

export type TimeSlot = {
  id: string;
  label: string;
  sublabel: string;
};

export type SiteConfig = {
  businessName: string;
  tagline: string;
  badgeText: string;
  logo: string | null;
  /** "square" para ícono cuadrado (default), "wordmark" para logo horizontal ancho */
  logoStyle?: "square" | "wordmark";
  /** "dark" (default grafito), "light" (blanco JD), "forest" (verde bosque Faconza), "carbon" (carbón Motor Studio) o "navy" (negro + azul marino Expert Frenos) */
  headerTheme?: "dark" | "light" | "forest" | "carbon" | "navy";
  /** "rounded" (default moderno) o "sharp" (cuadrado arquitectónico estilo JD) */
  uiStyle?: "rounded" | "sharp";
  /** Ruta base para enlaces internos (ej. "/" o "/jd") */
  homePath?: string;
  /** Web oficial actual del taller (opcional, útil para propuestas integradas) */
  websiteUrl?: string;
  /** Insignia verificada extra en cabecera (ej. "191k en YouTube") */
  highlightBadge?: string;
  whatsappNumber: string;
  colors: {
    primary: string;
    primaryDark: string;
    accent: string;
    background: string;
  };
  contact: {
    phone: string;
    landline?: string;
    email: string;
    sector: string;
    address: string;
    mapsUrl: string;
    hours: string;
    responseTime: string;
  };
  trust: {
    rating: string;
    reviewCount: number;
    yearsExperience: number;
    highlights: string[];
  } | null;
  popularBrands: string[];
  timeSlots: TimeSlot[];
  vehicleTypes: VehicleType[];
  services: Service[];
  allowMultipleServices: boolean;
  minDaysAhead: number;
  locale: string;
  allowPreviewParams: boolean;
};

export const siteConfig: SiteConfig = {
  businessName: "Taller AutoPro",
  tagline: "Cotiza el mantenimiento o reparación de tu vehículo en menos de 1 minuto y recíbela directo en tu WhatsApp.",
  badgeText: "Quito · Cotización gratis y sin compromiso",
  logo: "/logo.svg",

  whatsappNumber: "593990000000",

  colors: {
    primary: "#1d4ed8", // azul cobalto automotriz
    primaryDark: "#1e40af", // hover / estado activo
    accent: "#f59e0b", // ámbar señal
    background: "#f3f5f8", // gris técnico limpio
  },

  contact: {
    phone: "+593 99 000 0000",
    email: "citas@tallerautopro.ec",
    sector: "Norte de Quito · Av. 10 de Agosto",
    address: "Av. 10 de Agosto N35-120 y Mariana de Jesús, Quito",
    mapsUrl: "https://maps.google.com/?q=Av+10+de+Agosto+y+Mariana+de+Jesus+Quito",
    hours: "Lun–Vie 8:00–18:00 · Sáb 8:00–13:00",
    responseTime: "Respondemos en ~15 min",
  },

  trust: {
    rating: "4.9",
    reviewCount: 185,
    yearsExperience: 12,
    highlights: [
      "Diagnóstico claro antes de reparar",
      "Garantía en mano de obra y repuestos",
      "Atención directa por WhatsApp",
    ],
  },

  popularBrands: ["Chevrolet", "Kia", "Hyundai", "Toyota", "Nissan", "Mazda", "Suzuki", "Chery"],

  timeSlots: [
    { id: "manana", label: "En la mañana", sublabel: "8:00 – 12:00" },
    { id: "tarde", label: "En la tarde", sublabel: "14:00 – 18:00" },
    { id: "cualquiera", label: "Cualquier hora", sublabel: "Me adapto" },
  ],

  vehicleTypes: [
    { id: "auto", label: "Auto / Sedán", subtitle: "Compacto o familiar", icon: "auto" },
    { id: "suv", label: "SUV / 4x4", subtitle: "Jeep o crossover", icon: "suv" },
    { id: "camioneta", label: "Camioneta", subtitle: "Cabina simple o doble", icon: "camioneta" },
    { id: "moto", label: "Moto", subtitle: "Urbana o trabajo", icon: "moto" },
    { id: "furgoneta", label: "Furgoneta", subtitle: "Carga o comercial", icon: "furgoneta" },
  ],

  services: [
    {
      id: "abc-motor",
      label: "ABC de motor",
      description: "Aceite, filtros, bujías y chequeo general",
      icon: "engine",
      priceHint: "Desde $35",
      popular: true,
    },
    {
      id: "frenos",
      label: "ABC de frenos",
      description: "Pastillas, zapatas, rectificación y líquido",
      icon: "brakes",
      priceHint: "Desde $25",
      popular: true,
    },
    {
      id: "pre-rtv",
      label: "Revisión Pre-RTV",
      description: "Puesta a punto para aprobar la Revisión AMT",
      icon: "inspection",
      priceHint: "Desde $20",
      popular: true,
    },
    {
      id: "escaner",
      label: "Escáner automotriz",
      description: "Diagnóstico computarizado y testigos",
      icon: "scanner",
      priceHint: "Desde $15",
    },
    {
      id: "suspension",
      label: "Suspensión y dirección",
      description: "Amortiguadores, mesas, terminales y ruidos",
      icon: "suspension",
    },
    {
      id: "llantas",
      label: "Llantas y alineación",
      description: "Alineación, balanceo y rotación",
      icon: "tire",
    },
    {
      id: "electricidad",
      label: "Sistema eléctrico",
      description: "Batería, alternador, arranque y luces",
      icon: "battery",
    },
    {
      id: "aire",
      label: "Aire acondicionado",
      description: "Recarga de gas, limpieza y fugas",
      icon: "ac",
    },
    {
      id: "pintura",
      label: "Enderezada y pintura",
      description: "Golpes, rayones y pulido profesional",
      icon: "paint",
    },
    {
      id: "lavado",
      label: "Lavado rápido / Express",
      description: "Lavado exterior, aspirado interior y brillo",
      icon: "wash",
      priceHint: "Desde $10",
      popular: true,
    },
    {
      id: "otro",
      label: "Otro servicio",
      description: "Cuéntanos qué falla presenta tu carro",
      icon: "wrench",
    },
  ],

  /** Permitir seleccionar varios servicios en una misma cotización */
  allowMultipleServices: true,

  /** Días mínimos de antelación para la fecha preferida (0 = hoy) */
  minDaysAhead: 0,

  locale: "es-EC",

  /** Permite personalizar la demo con parámetros URL (?taller=...&sector=...&tel=...&wa=...&color=...) */
  allowPreviewParams: true,
};
