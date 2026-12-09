import { requireSession } from "@/lib/portal/auth";
import { Empty, ItemLink, PortalShell, StatusPill, formatDate } from "@/components/portal/ui";

export const metadata = { title: "Content Calendar" };

export default async function CalendarPage() {
  const { client } = await requireSession();
  const items = [...client.calendar].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <PortalShell title="Content Calendar" subtitle="Upcoming posts and campaigns.">
      {items.length === 0 ? (
        <Empty>Nothing scheduled yet.</Empty>
      ) : (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-ink-raised">
          {items.map((item) => (
            <li key={`${item.date}-${item.title}`} className="flex flex-wrap items-center gap-x-5 gap-y-2 px-5 py-4">
              <span className="w-28 shrink-0 text-[0.875rem] text-fg-muted">{formatDate(item.date)}</span>
              <span className="min-w-0 flex-1 text-[0.9375rem]">
                <ItemLink href={item.link}>{item.title}</ItemLink>
                <span className="block text-[0.8125rem] text-fg-subtle">{item.channel}</span>
              </span>
              <StatusPill status={item.status} />
            </li>
          ))}
        </ul>
      )}
    </PortalShell>
  );
}
