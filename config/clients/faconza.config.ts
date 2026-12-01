import type { SiteConfig } from "@/config/site.config";

/**
 * Configuración a medida para Talleres Faconza (Quito, Ecuador)
 * Basada en la identidad oficial de https://www.faconza.com (desde 1974)
 */
export const faconzaSiteConfig: SiteConfig = {
  businessName: "Talleres Faconza",
  tagline:
    "Especialistas en Land Rover y vehículos multimarca en Quito desde 1974. ABC de motor y frenos, suspensión, pintura y enderezada, alineación y servicio express.",
  badgeText: "Quito · Land Rover y Multimarca desde 1974",
  logo: "/clients/faconza/logo.png",
  logoStyle: "wordmark",
  headerTheme: "forest",
  uiStyle: "rounded",
  homePath: "/faconza",
  websiteUrl: "https://www.faconza.com",
  highlightBadge: "Especialistas Land Rover y Multimarca · Desde 1974",

  whatsappNumber: "593985585326",

  colors: {
    primary: "#015926", // Verde tradicional Land Rover / Faconza (.btn-forest-green-traditional)
    primaryDark: "#01471e", // Verde bosque oscuro oficial hover
    accent: "#F26328", // Naranja cobre oficial del emblema y .btn-deep-carrot-orange
    background: "#f3f6f4", // Gris verdoso técnico limpio
  },

  contact: {
    phone: "098 558 5326",
    landline: "(02) 2419-186",
    email: "info@faconza.com",
    sector: "Av. Capitán Ramón Borja · Norte de Quito",
    address: "Av. Capitán Ramón Borja Oe2-191 y José Gole, Quito",
    mapsUrl: "https://maps.google.com/?q=Talleres+Faconza+Av+Capitan+Ramon+Borja+Quito",
    hours: "Atención en taller y servicio express a domicilio",
    responseTime: "Cotización y citas por WhatsApp",
  },

  trust: {
    rating: "4.9",
    reviewCount: 240,
    yearsExperience: 50,
    highlights: [
      "Trayectoria en Quito desde 1974 (+50 años de respaldo)",
      "Especialistas en Land Rover y vehículos multimarca",
      "Instalaciones completas, pintura y servicio express a domicilio",
    ],
  },

  // Exactas marcas destacadas en el letrero oficial de Talleres Faconza
  popularBrands: [
    "Land Rover",
    "Toyota",
    "Chevrolet",
    "Hyundai",
    "Suzuki",
    "Volkswagen",
    "BMW",
    "Mercedes-Benz",
  ],

  timeSlots: [
    { id: "manana", label: "En la mañana", sublabel: "08:00 – 12:00" },
    { id: "tarde", label: "En la tarde", sublabel: "13:30 – 17:30" },
    { id: "domicilio", label: "Express a domicilio", sublabel: "A coordinar" },
  ],

  // 4 tipos de vehículos (SUV / 4x4 Land Rover en primer lugar)
  vehicleTypes: [
    { id: "suv", label: "SUV / 4x4", subtitle: "Land Rover, Defender, 4x4", icon: "suv" },
    { id: "auto", label: "Auto / Sedán", subtitle: "Compacto o ejecutivo", icon: "auto" },
    { id: "camioneta", label: "Camioneta", subtitle: "Cabina simple o doble", icon: "camioneta" },
    { id: "furgoneta", label: "Furgoneta / Flota", subtitle: "Comercial o corporativa", icon: "furgoneta" },
  ],

  // Catálogo exacto publicado en www.faconza.com (8 servicios = grilla 4×2 perfecta)
  services: [
    {
      id: "abc-motor",
      label: "ABC de motor y aceite",
      description: "Aceite, lubricación, filtros, bujías y afinamiento",
      icon: "engine",
      popular: true,
    },
    {
      id: "frenos",
      label: "ABC de frenos",
      description: "Pastillas, discos, zapatas y chequeo hidráulico",
      icon: "brakes",
      popular: true,
    },
    {
      id: "suspension",
      label: "Suspensión y dirección",
      description: "Amortiguadores, mesas, terminales y chasis",
      icon: "suspension",
    },
    {
      id: "llantas",
      label: "Alineación y balanceo",
      description: "Alineación computarizada y balanceo de precisión",
      icon: "tire",
    },
    {
      id: "pintura",
      label: "Pintura y enderezada",
      description: "Carrocería, colisiones, reconstrucción y acabados",
      icon: "paint",
      popular: true,
    },
    {
      id: "escaner",
      label: "Diagnóstico / Express",
      description: "Diagnóstico integral en taller o servicio a domicilio",
      icon: "scanner",
      popular: true,
    },
    {
      id: "lavado",
      label: "Lavado / Grafito",
      description: "Lavado integral, grafito, detailing y desinfección",
      icon: "wash",
    },
    {
      id: "otro",
      label: "Escapes / Repuestos / Otro",
      description: "Sistema de escapes, repuestos o modificaciones",
      icon: "wrench",
    },
  ],

  allowMultipleServices: true,
  minDaysAhead: 0,
  locale: "es-EC",
  allowPreviewParams: false,
};

