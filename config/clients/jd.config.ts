import type { SiteConfig } from "@/config/site.config";

/**
 * Configuración a medida para Servicios Automotrices JD (Quito, Ecuador)
 * Basada en la identidad oficial de https://serviciosautomotricesjd.com
 */
export const jdSiteConfig: SiteConfig = {
  businessName: "Servicios Automotrices JD",
  tagline:
    "Diagnóstico electrónico, mantenimiento preventivo, revisión pre-compra y reparaciones multimarca en Quito con honestidad y eficiencia.",
  badgeText: "Quito · Diagnóstico y cotización directa",
  logo: "/clients/jd/logo.svg",
  logoStyle: "wordmark",
  headerTheme: "light",
  uiStyle: "sharp",
  homePath: "/jd",
  websiteUrl: "https://serviciosautomotricesjd.com",
  highlightBadge: "Kia · Hyundai · Chevrolet · Suzuki · Toyota · Chery",

  whatsappNumber: "593986528830",

  colors: {
    primary: "#ff7701", // Naranja oficial Servicios Automotrices JD
    primaryDark: "#d84d1d", // Naranja quemado del logotipo SVG oficial
    accent: "#1a1a1a", // Negro carbón oficial del sitio
    background: "#f7f7f7", // Fondo limpio estilo Astra/Elementor del sitio
  },

  contact: {
    phone: "098 652 8830",
    email: "diegointriago001@gmail.com",
    sector: "Sector Av. Los Granados · Quito",
    address: "Pasaje E14B N44-76 y De Los Naranjos (Av. Los Granados), Quito",
    mapsUrl: "https://maps.google.com/?q=Servicios+Automotrices+JD+Los+Granados+Quito",
    hours: "Lun–Vie 08:00–17:00 · Sáb 08:00–13:00",
    responseTime: "Citas y cotizaciones por WhatsApp",
  },

  trust: {
    rating: "4.9",
    reviewCount: 190,
    yearsExperience: 10,
    highlights: [
      "Diagnóstico electrónico profesional (ABS, ESP, Airbag, módulos)",
      "Precios justos, honestidad y eficiencia comprobada",
      "Aceptamos efectivo, transferencias y tarjetas de crédito",
    ],
  },

  // Orden exacto de marcas destacadas en la portada de serviciosautomotricesjd.com
  popularBrands: [
    "Kia",
    "Hyundai",
    "Chevrolet",
    "Suzuki",
    "Toyota",
    "Chery",
    "Nissan",
    "Mazda",
  ],

  timeSlots: [
    { id: "manana", label: "En la mañana", sublabel: "08:00 – 12:00" },
    { id: "tarde", label: "En la tarde", sublabel: "13:30 – 17:00" },
    { id: "sabado", label: "Sábado", sublabel: "08:00 – 13:00" },
  ],

  // 4 tipos de vehículos de 4 ruedas (cuadrícula limpia 2×2 acorde al enfoque multimarca de JD)
  vehicleTypes: [
    { id: "auto", label: "Auto / Sedán", subtitle: "Compacto o familiar", icon: "auto" },
    { id: "suv", label: "SUV / 4x4", subtitle: "Sportage, Tucson, Vitara", icon: "suv" },
    { id: "camioneta", label: "Camioneta", subtitle: "Cabina simple o doble", icon: "camioneta" },
    { id: "furgoneta", label: "Furgoneta", subtitle: "Carga o comercial", icon: "furgoneta" },
  ],

  // Catálogo exacto de servicios publicados en serviciosautomotricesjd.com
  services: [
    {
      id: "escaner",
      label: "Diagnóstico electrónico",
      description: "Computadoras, módulos, ABS, ESP, Airbag y testigos",
      icon: "scanner",
      popular: true,
    },
    {
      id: "abc-motor",
      label: "Mantenimiento preventivo",
      description: "ABC de motor, inyectores, embrague y distribución",
      icon: "engine",
      popular: true,
    },
    {
      id: "frenos",
      label: "Reparaciones y frenos",
      description: "Motores, cajas de cambio, pastillas y discos",
      icon: "brakes",
    },
    {
      id: "electricidad",
      label: "Electricidad automotriz",
      description: "Motor de arranque, alternador, batería y luces",
      icon: "battery",
    },
    {
      id: "pre-compra",
      label: "Revisión Pre-Compra",
      description: "Chequeo integral antes de comprar un vehículo usado",
      icon: "inspection",
      popular: true,
    },
    {
      id: "pre-rtv",
      label: "Revisión Técnica (RTV)",
      description: "Puesta a punto para aprobar la revisión vehicular",
      icon: "inspection",
    },
    {
      id: "suspension",
      label: "Dirección y suspensión",
      description: "Amortiguadores, mesas, terminales y ruidos",
      icon: "suspension",
    },
    {
      id: "otro",
      label: "Otro servicio / Consulta",
      description: "Cuéntanos qué falla o síntoma presenta tu auto",
      icon: "wrench",
    },
  ],

  allowMultipleServices: true,
  minDaysAhead: 0,
  locale: "es-EC",
  allowPreviewParams: false,
};
