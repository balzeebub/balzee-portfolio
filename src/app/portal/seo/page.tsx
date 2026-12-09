import { requireSession } from "@/lib/portal/auth";
import { Card, Empty, PortalShell } from "@/components/portal/ui";
import { cn } from "@/lib/utils";

export const metadata = { title: "SEO Center" };

const PRIORITY = {
  high: "border-orange-400/30 bg-orange-400/10 text-orange-300",
  medium: "border-sky-400/30 bg-sky-400/10 text-sky-300",
  low: "border-line-strong bg-white/[0.04] text-fg-muted",
} as const;

export default async function SeoPage() {
  const { client } = await requireSession();
  const { keywords, recommendations } = client.seo;

  return (
    <PortalShell title="SEO Center" subtitle="Keywords and recommendations.">
      <h2 className="text-[1.25rem]">Keywords we&apos;re tracking</h2>
      {keywords.length === 0 ? (
        <div className="mt-4"><Empty>No keywords tracked yet.</Empty></div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-ink-raised">
          <table className="w-full text-left text-[0.9375rem]">
            <thead className="text-[0.8125rem] text-fg-subtle">
              <tr className="border-b border-line">
                <th className="px-5 py-3 font-normal">Keyword</th>
                <th className="px-5 py-3 font-normal">Google position</th>
                <th className="px-5 py-3 font-normal">Monthly searches</th>
                <th className="px-5 py-3 font-normal">Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {keywords.map((k) => (
                <tr key={k.term}>
                  <td className="px-5 py-3">{k.term}</td>
                  <td className="px-5 py-3 text-fg-muted">{k.position ?? "–"}</td>
                  <td className="px-5 py-3 text-fg-muted">{k.volume?.toLocaleString("en-US") ?? "–"}</td>
                  <td
                    className={cn(
                      "px-5 py-3",
                      k.change?.startsWith("+") ? "text-accent-soft" : k.change?.startsWith("-") ? "text-orange-300" : "text-fg-subtle",
                    )}
                  >
                    {k.change ?? "–"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2 className="mt-12 text-[1.25rem]">Recommendations</h2>
      <div className="mt-4 space-y-3">
        {recommendations.length === 0 ? (
          <Empty>No recommendations right now.</Empty>
        ) : (
          recommendations.map((r) => (
            <Card key={r.title}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <p className="text-[1rem] font-medium">{r.title}</p>
                <span className={cn("rounded-full border px-2.5 py-0.5 text-[0.75rem] font-medium", PRIORITY[r.priority])}>
                  {r.priority[0].toUpperCase() + r.priority.slice(1)} priority
                </span>
              </div>
              <p className="mt-2 text-[0.9375rem] text-fg-muted">{r.detail}</p>
            </Card>
          ))
        )}
      </div>
    </PortalShell>
  );
}
