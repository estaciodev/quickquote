import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/config/site.config";
import SiteConfigProvider from "@/components/SiteConfigProvider";
import LayoutShell from "@/components/LayoutShell";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${siteConfig.businessName} · Cotización por WhatsApp en Quito`,
  description: siteConfig.tagline,
  icons: siteConfig.logo ? { icon: siteConfig.logo } : undefined,
  openGraph: {
    title: `${siteConfig.businessName} · Cotiza en 1 minuto`,
    description: siteConfig.tagline,
    locale: "es_EC",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const vars = {
    "--brand": siteConfig.colors.primary,
    "--brand-dark": siteConfig.colors.primaryDark,
    "--accent": siteConfig.colors.accent,
    "--surface": siteConfig.colors.background,
  } as CSSProperties;

  return (
    <html lang="es-EC" className={`${jakarta.variable} ${jetbrains.variable}`}>
      <body
        style={vars}
        className="text-slate-900 antialiased selection:bg-brand/20 selection:text-slate-900"
      >
        <SiteConfigProvider>
          <LayoutShell>{children}</LayoutShell>
        </SiteConfigProvider>
      </body>
    </html>
  );
}
