"use client";

import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import NavProgress from "@/components/NavProgress";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

// Every page gets the shared header and footer, except the embeddable chart,
// which other sites show inside an iframe and must stay bare.
export default function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/embed")) return <>{children}</>;
  return (
    <>
      <Suspense fallback={null}>
        <NavProgress />
      </Suspense>
      <SiteHeader />
      {children}
      <SiteFooter />
    </>
  );
}
