import { siteConfig } from "@/config/site.config";
import ConfirmationView from "@/components/ConfirmationView";

export const metadata = {
  title: `Cotización lista · ${siteConfig.businessName}`,
};

export default function Confirmacion() {
  return <ConfirmationView />;
}
