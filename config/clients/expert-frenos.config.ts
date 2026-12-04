import type { SiteConfig } from "@/config/site.config";

/**
 * Configuración a medida para Expert Frenos · Tecnicentro Automotriz (Quito, Ecuador)
 * Basada en la identidad oficial de https://expertfrenos.com (Llano Grande y Calderón)
 */
export const expertFrenosSiteConfig: SiteConfig = {
  businessName: "Expert Frenos",
  tagline:
    "Tecnicentro automotriz especializado en frenos, rectificación de discos y tambores, alineación, suspensión y mantenimiento de aceite en Llano Grande y Calderón. Rescate 24/7.",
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

  services: [
    {
      id: "frenos",
      label: "ABC de frenos",
      description: "Pastillas, zapatas, líquido y chequeo completo",
      icon: "brakes",
      popular: true,
    },
    {
      id: "llantas",
      label: "Alineación y balanceo",
      description: "Alineación computarizada y balanceo de ruedas",
      icon: "tire",
      popular: true,
    },
    {
      id: "camber-caster",
      label: "Corrección de camber y caster",
      description: "Ajuste de los ángulos de alineación",
      icon: "tire",
    },
    {
      id: "rectificacion",
      label: "Rectificación de discos y tambores",
      description: "Rectificación de las superficies de frenado",
      icon: "brakes",
      popular: true,
    },
    {
      id: "zapatas",
      label: "Empacada de zapatas de frenos",
      description: "Renovación del material de fricción de las zapatas",
      icon: "brakes",
    },
    {
      id: "servofreno",
      label: "Reparación de servofreno",
      description: "Revisión y reparación de la asistencia de frenado",
      icon: "brakes",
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
      label: "Diagnóstico computarizado",
      description: "Lectura de códigos de falla y revisión de testigos",
      icon: "scanner",
    },
    {
      id: "aceite",
      label: "Mantenimiento de aceite",
      description: "Cambio de aceite y filtro del motor",
      icon: "engine",
    },
    {
      id: "venta-llantas",
      label: "Venta de llantas",
      description: "Consulta medidas y disponibilidad para tu vehículo",
      icon: "tire",
    },
    {
      id: "repuestos",
      label: "Repuestos en general",
      description: "Consulta repuestos según la marca y el modelo",
      icon: "wrench",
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
