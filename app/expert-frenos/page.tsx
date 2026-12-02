import type { Metadata } from "next";
import { expertFrenosSiteConfig } from "@/config/clients/expert-frenos.config";
import QuoteForm from "@/components/QuoteForm";

export const metadata: Metadata = {
  title: `${expertFrenosSiteConfig.businessName} · Tecnicentro Automotriz | Quito`,
  description: expertFrenosSiteConfig.tagline,
  icons: { icon: "/clients/expert-frenos/logo.jpg" },
  openGraph: {
    title: `${expertFrenosSiteConfig.businessName} · Cotiza frenos y mantenimiento en 1 minuto`,
    description: expertFrenosSiteConfig.tagline,
    locale: "es_EC",
    type: "website",
  },
};

export default function ExpertFrenosPage() {
  return (
    <div className="flex-1 min-h-0 w-full max-w-7xl mx-auto px-3 sm:px-5 py-2.5 sm:py-3 flex flex-col lg:overflow-hidden">
      <QuoteForm />
    </div>
  );
}
