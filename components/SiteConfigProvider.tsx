"use client";

import { createContext, Suspense, useContext, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { siteConfig, type SiteConfig } from "@/config/site.config";
import { darkenHex } from "@/lib/quote";

const SiteConfigContext = createContext<SiteConfig>(siteConfig);

export function useSiteConfig() {
  return useContext(SiteConfigContext);
}

function PreviewParamsSync({ onChange }: { onChange: (cfg: SiteConfig) => void }) {
  const params = useSearchParams();

  useEffect(() => {
    if (!siteConfig.allowPreviewParams) return;

    const taller = params.get("taller")?.trim();
    const sector = params.get("sector")?.trim();
    const direccion = params.get("direccion")?.trim();
    const tel = params.get("tel")?.trim();
    const wa = params.get("wa")?.replace(/\D/g, "");
    const horario = params.get("horario")?.trim();
    const colorParam = params.get("color")?.replace("#", "").trim();

    const hasOverride = Boolean(taller || sector || direccion || tel || wa || horario || colorParam);
    if (!hasOverride) {
      onChange(siteConfig);
      document.body.style.setProperty("--brand", siteConfig.colors.primary);
      document.body.style.setProperty("--brand-dark", siteConfig.colors.primaryDark);
      return;
    }

    const validColor = colorParam && /^[0-9a-fA-F]{6}$/.test(colorParam) ? `#${colorParam}` : null;
    const primary = validColor ?? siteConfig.colors.primary;
    const primaryDark = validColor ? darkenHex(primary, 24) : siteConfig.colors.primaryDark;

    const merged: SiteConfig = {
      ...siteConfig,
      businessName: taller || siteConfig.businessName,
      logo: taller && params.get("logo") !== "keep" ? null : siteConfig.logo,
      whatsappNumber: wa && wa.length >= 9 ? wa : siteConfig.whatsappNumber,
      colors: {
        ...siteConfig.colors,
        primary,
        primaryDark,
      },
      contact: {
        ...siteConfig.contact,
        sector: sector || siteConfig.contact.sector,
        address: direccion || (sector ? `${sector}, Quito` : siteConfig.contact.address),
        phone: tel || siteConfig.contact.phone,
        hours: horario || siteConfig.contact.hours,
      },
    };

    onChange(merged);

    document.body.style.setProperty("--brand", merged.colors.primary);
    document.body.style.setProperty("--brand-dark", merged.colors.primaryDark);
    document.title = `${merged.businessName} · Cotización por WhatsApp`;
  }, [params, onChange]);

  return null;
}

export default function SiteConfigProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<SiteConfig>(siteConfig);

  return (
    <SiteConfigContext.Provider value={config}>
      <Suspense fallback={null}>
        <PreviewParamsSync onChange={setConfig} />
      </Suspense>
      {children}
    </SiteConfigContext.Provider>
  );
}
