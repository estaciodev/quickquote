"use client";

import { createContext, Suspense, useContext, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { siteConfig, type SiteConfig } from "@/config/site.config";
import { jdSiteConfig } from "@/config/clients/jd.config";
import { faconzaSiteConfig } from "@/config/clients/faconza.config";
import { motorStudioSiteConfig } from "@/config/clients/motor-studio.config";
import { expertFrenosSiteConfig } from "@/config/clients/expert-frenos.config";
import { darkenHex } from "@/lib/quote";

const SiteConfigContext = createContext<SiteConfig>(siteConfig);

export function useSiteConfig() {
  return useContext(SiteConfigContext);
}

function getBaseConfigForPath(pathname: string | null): SiteConfig {
  if (pathname && (pathname === "/jd" || pathname.startsWith("/jd/"))) {
    return jdSiteConfig;
  }
  if (pathname && (pathname === "/faconza" || pathname.startsWith("/faconza/"))) {
    return faconzaSiteConfig;
  }
  if (pathname && (pathname === "/motor-studio" || pathname.startsWith("/motor-studio/"))) {
    return motorStudioSiteConfig;
  }
  if (pathname && (pathname === "/expert-frenos" || pathname.startsWith("/expert-frenos/"))) {
    return expertFrenosSiteConfig;
  }
  return siteConfig;
}

function applyThemeVars(cfg: SiteConfig) {
  document.body.style.setProperty("--brand", cfg.colors.primary);
  document.body.style.setProperty("--brand-dark", cfg.colors.primaryDark);
  document.body.style.setProperty("--accent", cfg.colors.accent);
  document.body.style.setProperty("--surface", cfg.colors.background);
}

function PreviewParamsSync({
  baseConfig,
  onChange,
}: {
  baseConfig: SiteConfig;
  onChange: (cfg: SiteConfig) => void;
}) {
  const params = useSearchParams();

  useEffect(() => {
    if (!baseConfig.allowPreviewParams) {
      onChange(baseConfig);
      applyThemeVars(baseConfig);
      return;
    }

    const taller = params.get("taller")?.trim();
    const sector = params.get("sector")?.trim();
    const direccion = params.get("direccion")?.trim();
    const tel = params.get("tel")?.trim();
    const wa = params.get("wa")?.replace(/\D/g, "");
    const horario = params.get("horario")?.trim();
    const colorParam = params.get("color")?.replace("#", "").trim();

    const hasOverride = Boolean(taller || sector || direccion || tel || wa || horario || colorParam);
    if (!hasOverride) {
      onChange(baseConfig);
      applyThemeVars(baseConfig);
      return;
    }

    const validColor = colorParam && /^[0-9a-fA-F]{6}$/.test(colorParam) ? `#${colorParam}` : null;
    const primary = validColor ?? baseConfig.colors.primary;
    const primaryDark = validColor ? darkenHex(primary, 24) : baseConfig.colors.primaryDark;

    const merged: SiteConfig = {
      ...baseConfig,
      businessName: taller || baseConfig.businessName,
      logo: taller && params.get("logo") !== "keep" ? null : baseConfig.logo,
      whatsappNumber: wa && wa.length >= 9 ? wa : baseConfig.whatsappNumber,
      colors: {
        ...baseConfig.colors,
        primary,
        primaryDark,
      },
      contact: {
        ...baseConfig.contact,
        sector: sector || baseConfig.contact.sector,
        address: direccion || (sector ? `${sector}, Quito` : baseConfig.contact.address),
        phone: tel || baseConfig.contact.phone,
        hours: horario || baseConfig.contact.hours,
      },
    };

    onChange(merged);
    applyThemeVars(merged);
    document.title = `${merged.businessName} · Cotización por WhatsApp`;
  }, [baseConfig, params, onChange]);

  return null;
}

export default function SiteConfigProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const baseConfig = getBaseConfigForPath(pathname);
  const [config, setConfig] = useState<SiteConfig>(baseConfig);

  useEffect(() => {
    setConfig(baseConfig);
    applyThemeVars(baseConfig);
  }, [baseConfig]);

  return (
    <SiteConfigContext.Provider value={config}>
      <Suspense fallback={null}>
        <PreviewParamsSync baseConfig={baseConfig} onChange={setConfig} />
      </Suspense>
      {children}
    </SiteConfigContext.Provider>
  );
}
