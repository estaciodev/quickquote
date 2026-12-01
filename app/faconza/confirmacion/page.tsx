import type { Metadata } from "next";
import { faconzaSiteConfig } from "@/config/clients/faconza.config";
import ConfirmationView from "@/components/ConfirmationView";

export const metadata: Metadata = {
  title: `Cotización lista · ${faconzaSiteConfig.businessName}`,
  icons: { icon: "/clients/faconza/favicon.png" },
};

export default function FaconzaConfirmacionPage() {
  return <ConfirmationView />;
}

