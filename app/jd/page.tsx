import type { Metadata } from "next";
import { jdSiteConfig } from "@/config/clients/jd.config";
import QuoteForm from "@/components/QuoteForm";

export const metadata: Metadata = {
  title: `${jdSiteConfig.businessName} · Cotizador en línea | Quito`,
  description: jdSiteConfig.tagline,
  icons: { icon: "/clients/jd/icon.png" },
  openGraph: {
    title: `${jdSiteConfig.businessName} · Cotiza tu vehículo en 1 minuto`,
    description: jdSiteConfig.tagline,
    locale: "es_EC",
    type: "website",
  },
};

export default function ServiciosJDPage() {
  return (
    <div className="flex-1 min-h-0 w-full max-w-7xl mx-auto px-3 sm:px-5 py-2.5 sm:py-3 flex flex-col lg:overflow-hidden">
      <QuoteForm />
    </div>
  );
}
