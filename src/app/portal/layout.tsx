import type { Metadata } from "next";

/*
 * The client portal is hidden on purpose: no links from the site, not in the
 * sitemap, and never indexed. It is not listed in robots.txt either, since a
 * Disallow line would advertise the path and stop crawlers from seeing the
 * noindex. next.config.ts also sends an X-Robots-Tag header for /portal.
 */
export const metadata: Metadata = {
  title: "Client portal",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
};

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return children;
}
