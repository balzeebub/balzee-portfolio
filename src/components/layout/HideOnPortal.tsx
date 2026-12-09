"use client";

import { usePathname } from "next/navigation";

/**
 * Hides the public site's navbar and footer inside the client portal. The
 * portal is for onboarded clients only, so it shouldn't carry the marketing
 * nav or the "Book a Discovery Call" button.
 */
export function HideOnPortal({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/portal" || pathname?.startsWith("/portal/")) return null;
  return <>{children}</>;
}
