import type { Metadata } from "next";
import { jdSiteConfig } from "@/config/clients/jd.config";
import ConfirmationView from "@/components/ConfirmationView";

export const metadata: Metadata = {
  title: `Cotización lista · ${jdSiteConfig.businessName}`,
  icons: { icon: "/clients/jd/icon.png" },
};

export default function JDConfirmacionPage() {
  return <ConfirmationView />;
}
