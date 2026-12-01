import type { Metadata } from "next";
import { faconzaSiteConfig } from "@/config/clients/faconza.config";
import QuoteForm from "@/components/QuoteForm";

export const metadata: Metadata = {
  title: `${faconzaSiteConfig.businessName} · Cotizador en línea | Quito`,
  description: faconzaSiteConfig.tagline,
  icons: { icon: "/clients/faconza/favicon.png" },
  openGraph: {
    title: `${faconzaSiteConfig.businessName} · Cotiza tu vehículo en 1 minuto`,
    description: faconzaSiteConfig.tagline,
    locale: "es_EC",
    type: "website",
  },
};

export default function TalleresFaconzaPage() {
  return (
    <div className="flex-1 min-h-0 w-full max-w-7xl mx-auto px-3 sm:px-5 py-2.5 sm:py-3 flex flex-col lg:overflow-hidden">
      <QuoteForm />
    </div>
  );
}

