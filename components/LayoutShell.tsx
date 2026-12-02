"use client";

import { Suspense, useState, useEffect, type CSSProperties } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useSiteConfig } from "@/components/SiteConfigProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

function EmbedFlagReader({ onChange }: { onChange: (embedded: boolean) => void }) {
  const params = useSearchParams();
  useEffect(() => {
    const v = params.get("embed");
    onChange(v === "1" || v === "true");
  }, [params, onChange]);
  return null;
}

export default function LayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const config = useSiteConfig();
  const [embedded, setEmbedded] = useState(false);

  const isSurveyHome =
    pathname === "/" ||
    pathname === "/jd" ||
    pathname === "/faconza" ||
    pathname === "/motor-studio" ||
    pathname === "/expert-frenos";

  const themeVars = {
    "--brand": config.colors.primary,
    "--brand-dark": config.colors.primaryDark,
    "--accent": config.colors.accent,
    "--surface": config.colors.background,
    backgroundColor: "var(--surface)",
  } as CSSProperties;

  const isSharp = config.uiStyle === "sharp";

  return (
    <div
      style={themeVars}
      data-ui-style={config.uiStyle ?? "rounded"}
      className={`${
        isSurveyHome
          ? "min-h-dvh lg:h-dvh lg:overflow-hidden flex flex-col"
          : "min-h-dvh flex flex-col"
      } ${isSharp ? "jd-diagonal-bg" : ""}`}
    >
      <Suspense fallback={null}>
        <EmbedFlagReader onChange={setEmbedded} />
      </Suspense>

      {!embedded && <Header compact={isSurveyHome} />}

      <main
        className={
          isSurveyHome
            ? "flex-1 min-h-0 w-full flex flex-col lg:overflow-hidden"
            : "flex-1 w-full"
        }
      >
        {children}
      </main>

      {!embedded && <Footer compact={isSurveyHome} />}
    </div>
  );
}
