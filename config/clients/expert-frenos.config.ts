import type { SiteConfig } from "@/config/site.config";

/**
 * Configuración a medida para Expert Frenos · Tecnicentro Automotriz (Quito, Ecuador)
 * Basada en la identidad oficial de https://expertfrenos.com (Llano Grande y Calderón)
 */
export const expertFrenosSiteConfig: SiteConfig = {
  businessName: "Expert Frenos",
  tagline:
    "Tecnicentro automotriz especializado en frenos, rectificación de discos y tambores, alineación, suspensión y ABC de motor en Llano Grande y Calderón. Rescate 24/7.",
  badgeText: "Llano Grande y Calderón · Tecnicentro Automotriz",
  logo: "/clients/expert-frenos/logo.jpg",
  logoStyle: "wordmark",
  headerTheme: "navy",
  uiStyle: "rounded",
  homePath: "/expert-frenos",
  websiteUrl: "https://expertfrenos.com",
  highlightBadge: "Especialistas en Frenos · Llano Grande y Calderón",

  whatsappNumber: "593996148070",

  colors: {
    primary: "#D81324", // Rojo caliper oficial (--e-global-color-primary de expertfrenos.com)
    primaryDark: "#ad0f1d", // Rojo oscuro para hover / activo
    accent: "#0B2154", // Azul marino oficial (--e-global-color-secondary de expertfrenos.com)
    background: "#eef2f6", // Fondo gris-azul metálico inspirado en --e-global-color-ba42ddb (#E7EBF0)
  },

  contact: {
    phone: "099 614 8070",
    landline: "098 396 2226",
    email: "info@expertfrenos.com",
    sector: "Matriz Llano Grande · Sucursal Calderón",
    address: "Matriz: García Moreno N2-12 y Carapungo (Llano Grande) · Sucursal: García N2-12 y Geovanni Calles (Calderón)",
    mapsUrl: "https://maps.google.com/?q=EXPERT-FRENOS+Llano+Grande+Quito",
    hours: "Lun–Vie 08:00–17:30 · Sáb 08:00–15:00",
    responseTime: "Atención directa con Marcelo · Rescate 24/7",
  },

  trust: {
    rating: "4.9",
    reviewCount: 160,
    yearsExperience: 10,
    highlights: [
      "Ex técnico de Honda, Volkswagen y Metrocar (+10 años)",
      "Autos americanos, europeos, japoneses y chinos",
      "Matriz en Llano Grande, sucursal en Calderón y rescate 24/7",
    ],
  },

  // Marcas destacadas en expertfrenos.com (Honda y Volkswagen primero por experiencia en concesionario)
  popularBrands: [
    "Honda",
    "Volkswagen",
    "Chevrolet",
    "Toyota",
    "Kia",
    "Hyundai",
    "Mazda",
    "Nissan",
  ],

  timeSlots: [
    { id: "manana", label: "En la mañana", sublabel: "08:00 – 12:30" },
    { id: "tarde", label: "En la tarde", sublabel: "13:30 – 17:30" },
    { id: "sabado", label: "Sábado / Rescate", sublabel: "Sáb 08:00–15:00" },
  ],

  vehicleTypes: [
    { id: "auto", label: "Auto / Sedán", subtitle: "Compacto o familiar", icon: "auto" },
    { id: "suv", label: "SUV / 4x4", subtitle: "Jeep o crossover", icon: "suv" },
    { id: "camioneta", label: "Camioneta", subtitle: "Cabina simple o doble", icon: "camioneta" },
    { id: "furgoneta", label: "Furgoneta", subtitle: "Carga o comercial", icon: "furgoneta" },
  ],

  // Catálogo exacto publicado en expertfrenos.com (8 servicios = grilla 4×2 balanceada)
  services: [
    {
      id: "frenos",
      label: "ABC y sistema de frenos",
      description: "Pastillas, zapatas, líquido y chequeo completo",
      icon: "brakes",
      popular: true,
    },
    {
      id: "rectificacion",
      label: "Rectificación discos / tambores",
      description: "Rectificación de precisión y empacada de zapatas",
      icon: "brakes",
      popular: true,
    },
    {
      id: "servofreno",
      label: "Reparación de servofreno",
      description: "Hidrovack, bomba de freno y presión hidráulica",
      icon: "brakes",
    },
    {
      id: "llantas",
      label: "Alineación, balanceo y camber",
      description: "Alineación computarizada, camber y caster",
      icon: "tire",
      popular: true,
    },
    {
      id: "suspension",
      label: "Suspensión y dirección",
      description: "Amortiguadores, mesas, terminales y tren delantero",
      icon: "suspension",
      popular: true,
    },
    {
      id: "escaner",
      label: "Escáner y electricidad",
      description: "Diagnóstico computarizado, sensores y testigos",
      icon: "scanner",
    },
    {
      id: "abc-motor",
      label: "ABC de motor y cajas",
      description: "Inyectores, afinamiento, motores y cajas automáticas",
      icon: "engine",
    },
    {
      id: "lavado",
      label: "Lavada Express / Rescate",
      description: "Lavado express, membresías o rescate 24/7",
      icon: "wash",
    },
  ],

  allowMultipleServices: true,
  minDaysAhead: 0,
  locale: "es-EC",
  allowPreviewParams: false,
};
