"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function LayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isSurveyHome = pathname === "/";

  return (
    <div
      className={
        isSurveyHome
          ? "min-h-dvh lg:h-dvh lg:overflow-hidden flex flex-col"
          : "min-h-dvh flex flex-col"
      }
    >
      <Header compact={isSurveyHome} />
      <main
        className={
          isSurveyHome
            ? "flex-1 min-h-0 w-full flex flex-col lg:overflow-hidden"
            : "flex-1 w-full"
        }
      >
        {children}
      </main>
      <Footer compact={isSurveyHome} />
    </div>
  );
}
