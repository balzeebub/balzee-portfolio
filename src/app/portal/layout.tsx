import type { Metadata } from "next";
import { site } from "@/lib/site";
import { BalzeeLogo } from "@/components/brand/Logo";
import { Container } from "@/components/ui/Container";

/*
 * The client portal is hidden on purpose: no links from the site, not in the
 * sitemap, and never indexed. It is not listed in robots.txt either, since a
 * Disallow line would advertise the path and stop crawlers from seeing the
 * noindex. next.config.ts also sends an X-Robots-Tag header for /portal.
 *
 * It is for onboarded clients only, so the public navbar and footer are hidden
 * here (see HideOnPortal) and replaced by this plain header and footer.
 */
export const metadata: Metadata = {
  title: "Client portal",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
};

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line">
        <Container className="flex h-20 items-center">
          <BalzeeLogo
            className="flex items-center gap-3 text-white"
            markClassName="h-[1.625rem] w-auto"
            wordmarkClassName="h-[11.5px] w-auto"
          />
        </Container>
      </header>
      <div className="flex-1">{children}</div>
      <footer className="border-t border-line">
        <Container className="flex flex-wrap items-center justify-between gap-3 py-6 text-[0.8125rem] text-fg-subtle">
          <span>Questions? Email Bal at{" "}
            <a href={`mailto:${site.email}`} className="text-fg-muted hover:text-white">
              {site.email}
            </a>
          </span>
          <span>© {new Date().getFullYear()} {site.brand}</span>
        </Container>
      </footer>
    </div>
  );
}
