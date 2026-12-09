import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getSession } from "@/lib/portal/auth";
import { Container } from "@/components/ui/Container";
import { SignInForm } from "@/components/portal/SignInForm";
import { ItemLink, PortalShell, StatusPill, formatDate, sections } from "@/components/portal/ui";

export default async function PortalPage({
  searchParams,
}: {
  searchParams: Promise<{ link?: string }>;
}) {
  const session = await getSession();
  if (!session) return <SignIn expired={(await searchParams).link === "expired"} />;

  const { client } = session;

  return (
    <PortalShell
      back={false}
      title={`Welcome, ${client.name}.`}
      subtitle="Your marketing workspace. Everything we're working on, in one place."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {sections.map(({ href, title, blurb, Icon }) => (
          <Link
            key={href}
            href={href}
            className="group relative rounded-2xl border border-line bg-ink-raised p-6 transition-[border-color,background-color,translate] duration-300 hover:-translate-y-px hover:border-accent/40 hover:bg-white/[0.03]"
          >
            <Icon className="h-6 w-6 text-accent" strokeWidth={1.75} />
            <h2 className="mt-5 text-[1.25rem] leading-tight">{title}</h2>
            <p className="mt-1.5 text-[0.9375rem] text-fg-muted">{blurb}</p>
            <ArrowUpRight
              className="absolute top-6 right-6 h-4 w-4 text-fg-subtle transition-colors group-hover:text-accent"
              strokeWidth={1.75}
            />
          </Link>
        ))}
      </div>

      <section className="mt-14">
        <h2 className="text-[1.375rem]">Recent activity</h2>
        {client.activity.length === 0 ? (
          <p className="mt-4 text-[0.9375rem] text-fg-subtle">Nothing yet. Updates will show up here.</p>
        ) : (
          <ul className="mt-5 divide-y divide-line rounded-2xl border border-line bg-ink-raised">
            {client.activity.map((item) => (
              <li key={item.title} className="flex items-center gap-4 px-5 py-4">
                <StatusPill status={item.status} />
                <span className="flex-1 text-[0.9375rem]">
                  <ItemLink href={item.link}>{item.title}</ItemLink>
                </span>
                {item.date && (
                  <span className="hidden text-[0.8125rem] text-fg-subtle sm:block">
                    {formatDate(item.date)}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </PortalShell>
  );
}

function SignIn({ expired }: { expired: boolean }) {
  return (
    <div className="relative overflow-x-clip pt-10 pb-24 md:pt-14 md:pb-28">
      <Container>
        <div className="mx-auto w-full max-w-[34rem]">
          <span className="text-[0.8125rem] uppercase tracking-[0.14em] text-accent">
            Client portal
          </span>
          <h1 className="mt-4 text-[2.25rem] leading-[1.05] md:text-[2.75rem]">Sign in</h1>
          <p className="mt-4 text-[1.0625rem] text-fg-muted">
            Enter the email you use with Bal and we&apos;ll send you a sign-in link. No password
            needed.
          </p>
          {expired && (
            <p role="alert" className="mt-6 rounded-2xl border border-orange-400/25 bg-orange-400/[0.06] p-4 text-[0.9375rem] text-orange-200">
              That link has expired or isn&apos;t valid. Request a new one below.
            </p>
          )}
          <div className="mt-8">
            <SignInForm />
          </div>
        </div>
      </Container>
    </div>
  );
}
