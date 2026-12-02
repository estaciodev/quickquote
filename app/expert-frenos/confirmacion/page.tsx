import type { Metadata } from "next";
import { expertFrenosSiteConfig } from "@/config/clients/expert-frenos.config";
import ConfirmationView from "@/components/ConfirmationView";

export const metadata: Metadata = {
  title: `Cotización lista · ${expertFrenosSiteConfig.businessName}`,
  icons: { icon: "/clients/expert-frenos/logo.jpg" },
};

export default function ExpertFrenosConfirmacionPage() {
  return <ConfirmationView />;
}
