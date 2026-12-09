import { site } from "@/lib/site";
import { requireSession } from "@/lib/portal/auth";
import { Card, Empty, ItemLink, PortalShell, StatusPill, formatDate } from "@/components/portal/ui";

export const metadata = { title: "Approval Center" };

export default async function ApprovalsPage() {
  const { client } = await requireSession();
  const waiting = client.approvals.filter((a) => a.status === "review" || a.status === "changes");
  const done = client.approvals.filter((a) => !waiting.includes(a));

  return (
    <PortalShell title="Approval Center" subtitle="Review and approve content.">
      <p className="mb-8 text-[0.9375rem] text-fg-muted">
        Open an item to review it, then reply to Bal&apos;s email or write to{" "}
        <a className="text-accent-soft underline-offset-4 hover:underline" href={`mailto:${site.email}`}>
          {site.email}
        </a>{" "}
        with your approval or changes.
      </p>

      <h2 className="text-[1.25rem]">Waiting for you</h2>
      <div className="mt-4 space-y-3">
        {waiting.length === 0 ? (
          <Empty>You&apos;re all caught up.</Empty>
        ) : (
          waiting.map((item) => (
            <Card key={item.title}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[1rem] font-medium">
                    <ItemLink href={item.link}>{item.title}</ItemLink>
                  </p>
                  <p className="mt-1 text-[0.8125rem] text-fg-subtle">
                    {item.type}
                    {item.due && ` · Feedback by ${formatDate(item.due)}`}
                  </p>
                </div>
                <StatusPill status={item.status} />
              </div>
              {item.notes && <p className="mt-3 text-[0.9375rem] text-fg-muted">{item.notes}</p>}
            </Card>
          ))
        )}
      </div>

      {done.length > 0 && (
        <>
          <h2 className="mt-12 text-[1.25rem]">Done</h2>
          <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-ink-raised">
            {done.map((item) => (
              <li key={item.title} className="flex items-center gap-4 px-5 py-4">
                <span className="flex-1 text-[0.9375rem]">
                  <ItemLink href={item.link}>{item.title}</ItemLink>
                  <span className="block text-[0.8125rem] text-fg-subtle">{item.type}</span>
                </span>
                <StatusPill status={item.status} />
              </li>
            ))}
          </ul>
        </>
      )}
    </PortalShell>
  );
}
