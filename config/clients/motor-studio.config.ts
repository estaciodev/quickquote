import type { SiteConfig } from "@/config/site.config";

/**
 * Configuración a medida para Motor Studio Taller Automotriz (Valle de los Chillos, Quito)
 * Basada en la identidad oficial de https://motorstudiotallerautomotriz.com
 */
export const motorStudioSiteConfig: SiteConfig = {
  businessName: "Motor Studio",
  tagline:
    "Ingeniería automotriz y taller multimarca en Capelo, Valle de los Chillos. Diagnóstico computarizado, ABC de motor y frenos, embragues, cajas y pintura.",
  badgeText: "Capelo · Valle de los Chillos · Ingeniería Automotriz",
  logo: "/clients/motor-studio/logo.png",
  logoStyle: "wordmark",
  headerTheme: "carbon",
  uiStyle: "sharp",
  homePath: "/motor-studio",
  websiteUrl: "https://motorstudiotallerautomotriz.com",
  highlightBadge: "Ingeniería Automotriz · Taller Multimarca",

  whatsappNumber: "593998558761",

  colors: {
    primary: "#DC143C", // Rojo carmesí oficial (.text-primary de motorstudiotallerautomotriz.com)
    primaryDark: "#b00f2f", // Carmesí oscuro para hover / estado activo
    accent: "#161616", // Negro carbón motorsport del sitio oficial
    background: "#f4f5f6", // Gris técnico limpio estilo taller de ingeniería
  },

  contact: {
    phone: "099 855 8761",
    email: "",
    sector: "Capelo · Valle de los Chillos",
    address: "Los Romeros 160 y Mariana de Jesús, Capelo · Valle de los Chillos",
    mapsUrl:
      "https://maps.google.com/?q=Motor+Studio+Taller+Automotriz+Los+Romeros+160+Capelo+Valle+de+los+Chillos",
    hours: "Lun–Vie 08:30–17:30",
    responseTime: "Agenda tu cita directo por WhatsApp",
  },

  trust: {
    rating: "4.9",
    reviewCount: 140,
    yearsExperience: 10,
    highlights: [
      "Ingeniería automotriz y herramienta especializada",
      "Diagnóstico computarizado y mantenimiento por kilometraje",
      "Trabajo garantizado en mecánica, embragues, cajas y pintura",
    ],
  },

  popularBrands: [
    "Chevrolet",
    "Kia",
    "Hyundai",
    "Toyota",
    "Mazda",
    "Nissan",
    "Suzuki",
    "Volkswagen",
  ],

  timeSlots: [
    { id: "manana", label: "En la mañana", sublabel: "08:30 – 12:30" },
    { id: "tarde", label: "En la tarde", sublabel: "13:30 – 17:30" },
    { id: "cualquiera", label: "Cualquier hora", sublabel: "Lun a Vie" },
  ],

  vehicleTypes: [
    { id: "auto", label: "Auto / Sedán", subtitle: "Compacto o familiar", icon: "auto" },
    { id: "suv", label: "SUV / 4x4", subtitle: "Crossover o todoterreno", icon: "suv" },
    { id: "camioneta", label: "Camioneta", subtitle: "Cabina simple o doble", icon: "camioneta" },
    { id: "furgoneta", label: "Furgoneta", subtitle: "Carga o comercial", icon: "furgoneta" },
  ],

  // Catálogo exacto publicado en motorstudiotallerautomotriz.com (8 servicios = grilla 4×2 limpia)
  services: [
    {
      id: "escaner",
      label: "Scanner automotriz",
      description: "Diagnóstico computarizado y revisión electrónica",
      icon: "scanner",
      popular: true,
    },
    {
      id: "abc-motor",
      label: "ABC de motor y aceite",
      description: "Cambio de aceite, filtros y limpieza de inyectores",
      icon: "engine",
      popular: true,
    },
    {
      id: "frenos",
      label: "ABC de frenos",
      description: "Pastillas, discos, zapatas y líquido de frenos",
      icon: "brakes",
      popular: true,
    },
    {
      id: "embrague",
      label: "Embrague y cajas",
      description: "Cambio de embrague y reparación de cajas",
      icon: "wrench",
      popular: true,
    },
    {
      id: "distribucion",
      label: "Distribución y motor",
      description: "Kit de distribución y reparación general de motor",
      icon: "engine",
    },
    {
      id: "suspension",
      label: "Dirección y suspensión",
      description: "Amortiguadores, mesas, terminales y ruidos",
      icon: "suspension",
    },
    {
      id: "pintura",
      label: "Enderezado y pintura",
      description: "Carrocería, golpes y pintura automotriz",
      icon: "paint",
    },
    {
      id: "otro",
      label: "Preventivo / Otro",
      description: "Mantenimiento por kilometraje o falla específica",
      icon: "inspection",
    },
  ],

  allowMultipleServices: true,
  minDaysAhead: 0,
  locale: "es-EC",
  allowPreviewParams: false,
};
