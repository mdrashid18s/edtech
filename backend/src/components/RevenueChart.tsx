import { Formatter } from "@edutech/shared/format";

type Point = { month: string; revenue: string; orders: number };

/** Last 6 months of paid revenue. Single series: title names it, no legend. */
export function RevenueChart({ data }: { data: Point[] }) {
  // Fill missing months with zero so the time axis is continuous.
  const months: Point[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    months.push(data.find((p) => p.month === key) ?? { month: key, revenue: "0", orders: 0 });
  }
  const max = Math.max(...months.map((m) => Number(m.revenue)), 1);

  return (
    <figure>
      <div className="flex h-48 items-end gap-3 border-b border-line" aria-hidden="true">
        {months.map((m) => {
          const pct = (Number(m.revenue) / max) * 100;
          return (
            <div key={m.month} className="group relative flex h-full flex-1 items-end justify-center">
              {/* Hit target is the full column, larger than the bar itself. */}
              <div className="w-full max-w-10 rounded-t-[4px] bg-brand-500 transition-colors group-hover:bg-brand-700" style={{ height: `${Math.max(pct, Number(m.revenue) > 0 ? 2 : 0)}%` }} />
              <div className="pointer-events-none absolute bottom-full mb-2 hidden whitespace-nowrap rounded-lg border border-line bg-white px-3 py-2 text-xs shadow-card group-hover:block">
                <p className="font-semibold text-ink">{Formatter.month(m.month)}</p>
                <p className="text-ink-soft">{Formatter.amount(m.revenue)}</p>
                <p className="text-muted">{Formatter.plural(m.orders, "order")}</p>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex gap-3" aria-hidden="true">
        {months.map((m) => (
          <span key={m.month} className="flex-1 text-center text-xs text-muted">{Formatter.month(m.month)}</span>
        ))}
      </div>
      <table className="sr-only">
        <caption>Paid revenue by month</caption>
        <thead><tr><th>Month</th><th>Revenue</th><th>Orders</th></tr></thead>
        <tbody>
          {months.map((m) => (
            <tr key={m.month}><td>{Formatter.month(m.month)}</td><td>{Formatter.amount(m.revenue)}</td><td>{m.orders}</td></tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
