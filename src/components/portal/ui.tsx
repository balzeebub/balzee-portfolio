import Link from "next/link";
import { ArrowLeft, ExternalLink, LogOut } from "lucide-react";
import { Calendar, ChartLine, ClipboardCheck, Search } from "lucide-react";
import type { Status } from "@/content/portal/types";
import { cn } from "@/lib/utils";
import { Container } from "@/components/ui/Container";

export const sections = [
  {
    href: "/portal/calendar",
    title: "Content Calendar",
    blurb: "Upcoming posts and campaigns",
    Icon: Calendar,
  },
  {
    href: "/portal/approvals",
    title: "Approval Center",
    blurb: "Review and approve content",
    Icon: ClipboardCheck,
  },
  {
    href: "/portal/reports",
    title: "Marketing Reports",
    blurb: "Performance and insights",
    Icon: ChartLine,
  },
  {
    href: "/portal/seo",
    title: "SEO Center",
    blurb: "Keywords and recommendations",
    Icon: Search,
  },
] as const;

const STATUS: Record<Status, { label: string; className: string }> = {
  ready: { label: "Ready", className: "border-accent/30 bg-accent/10 text-accent-soft" },
  approved: { label: "Approved", className: "border-accent/30 bg-accent/10 text-accent-soft" },
  published: { label: "Published", className: "border-accent/30 bg-accent/10 text-accent-soft" },
  review: { label: "Review", className: "border-orange-400/30 bg-orange-400/10 text-orange-300" },
  changes: { label: "Changes requested", className: "border-orange-400/30 bg-orange-400/10 text-orange-300" },
  "in-progress": { label: "In progress", className: "border-line-strong bg-white/[0.04] text-fg-muted" },
  scheduled: { label: "Scheduled", className: "border-sky-400/30 bg-sky-400/10 text-sky-300" },
};

export function StatusPill({ status }: { status: Status }) {
  const { label, className } = STATUS[status];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[0.75rem] font-medium",
        className,
      )}
    >
      {label}
    </span>
  );
}

export function formatDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/** Opens a shared file in a new tab when the item has one. */
export function ItemLink({ href, children }: { href?: string; children: React.ReactNode }) {
  if (!href) return <>{children}</>;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 underline-offset-4 hover:text-accent-soft hover:underline"
    >
      {children}
      <ExternalLink className="h-3.5 w-3.5 text-fg-subtle" strokeWidth={1.75} aria-label="opens in a new tab" />
    </a>
  );
}

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("rounded-2xl border border-line bg-ink-raised p-5 md:p-6", className)}>
      {children}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="text-[0.9375rem] text-fg-subtle">{children}</p>;
}

/** Page frame shared by every signed-in portal page. */
export function PortalShell({
  title,
  subtitle,
  back = true,
  children,
}: {
  title: string;
  subtitle?: string;
  back?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="relative overflow-x-clip pt-32 pb-28 md:pt-40 md:pb-32">
      <Container>
        <div className="mx-auto w-full max-w-[60rem]">
          <div className="mb-10 flex items-center justify-between gap-4">
            {back ? (
              <Link
                href="/portal"
                className="inline-flex items-center gap-2 text-[0.8125rem] text-fg-subtle transition-colors hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                Back to your workspace
              </Link>
            ) : (
              <span className="text-[0.8125rem] uppercase tracking-[0.14em] text-accent">
                Client portal
              </span>
            )}
            <form action="/portal/logout" method="post">
              <button
                type="submit"
                className="inline-flex items-center gap-2 text-[0.8125rem] text-fg-subtle transition-colors hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
                Sign out
              </button>
            </form>
          </div>

          <h1 className="text-[2.25rem] leading-[1.05] md:text-[3rem]">{title}</h1>
          {subtitle && <p className="mt-4 text-[1.0625rem] text-fg-muted">{subtitle}</p>}

          <div className="mt-12">{children}</div>
        </div>
      </Container>
    </div>
  );
}
