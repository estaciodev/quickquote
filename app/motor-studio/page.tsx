import type { Metadata } from "next";
import { motorStudioSiteConfig } from "@/config/clients/motor-studio.config";
import QuoteForm from "@/components/QuoteForm";

export const metadata: Metadata = {
  title: `${motorStudioSiteConfig.businessName} Taller Automotriz · Cotizador | Valle de los Chillos`,
  description: motorStudioSiteConfig.tagline,
  icons: { icon: "/clients/motor-studio/favicon.ico" },
  openGraph: {
    title: `${motorStudioSiteConfig.businessName} · Agenda tu cita y cotiza en 1 minuto`,
    description: motorStudioSiteConfig.tagline,
    locale: "es_EC",
    type: "website",
  },
};

export default function MotorStudioPage() {
  return (
    <div className="flex-1 min-h-0 w-full max-w-7xl mx-auto px-3 sm:px-5 py-2.5 sm:py-3 flex flex-col lg:overflow-hidden">
      <QuoteForm />
    </div>
  );
}
