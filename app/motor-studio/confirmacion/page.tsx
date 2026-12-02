import type { Metadata } from "next";
import { motorStudioSiteConfig } from "@/config/clients/motor-studio.config";
import ConfirmationView from "@/components/ConfirmationView";

export const metadata: Metadata = {
  title: `Cotización lista · ${motorStudioSiteConfig.businessName}`,
  icons: { icon: "/clients/motor-studio/favicon.ico" },
};

export default function MotorStudioConfirmacionPage() {
  return <ConfirmationView />;
}
