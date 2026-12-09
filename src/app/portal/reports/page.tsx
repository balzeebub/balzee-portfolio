import { requireSession } from "@/lib/portal/auth";
import { Card, Empty, ItemLink, PortalShell } from "@/components/portal/ui";
import { cn } from "@/lib/utils";

export const metadata = { title: "Marketing Reports" };

export default async function ReportsPage() {
  const { client } = await requireSession();

  return (
    <PortalShell title="Marketing Reports" subtitle="Performance and insights.">
      {client.reports.length === 0 ? (
        <Empty>Your first report will appear here.</Empty>
      ) : (
        <div className="space-y-5">
          {client.reports.map((report) => (
            <Card key={`${report.title}-${report.period}`}>
              <p className="text-[0.8125rem] text-fg-subtle">{report.period}</p>
              <h2 className="mt-1 text-[1.25rem]">
                <ItemLink href={report.link}>{report.title}</ItemLink>
              </h2>
              <p className="mt-3 text-[0.9375rem] text-fg-muted">{report.summary}</p>
              {report.metrics && report.metrics.length > 0 && (
                <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
                  {report.metrics.map((metric) => (
                    <div key={metric.label} className="rounded-xl border border-line bg-ink p-4">
                      <dt className="text-[0.8125rem] text-fg-subtle">{metric.label}</dt>
                      <dd className="mt-1 font-display text-[1.5rem] font-semibold">{metric.value}</dd>
                      {metric.change && (
                        <dd
                          className={cn(
                            "text-[0.8125rem]",
                            metric.change.startsWith("+")
                              ? "text-accent-soft"
                              : metric.change.startsWith("-")
                                ? "text-orange-300"
                                : "text-fg-subtle",
                          )}
                        >
                          {metric.change}
                        </dd>
                      )}
                    </div>
                  ))}
                </dl>
              )}
            </Card>
          ))}
        </div>
      )}
    </PortalShell>
  );
}
