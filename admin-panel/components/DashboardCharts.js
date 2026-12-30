import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { money, statuses } from "@/lib/format";
import { Badge } from "./ui";

const compact = new Intl.NumberFormat("ru-RU", { notation: "compact" });
export function MonthlyChart({ data, metric }) {
  if (!data.length) return <p className="empty">За этот период нет заказов</p>;
  const sales = metric === "revenue";
  return (
    <>
      <div className="chart">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <ComposedChart
            data={data}
            margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
          >
            <CartesianGrid
              vertical={false}
              stroke="var(--line)"
              strokeDasharray="4 4"
            />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              tick={{ fontSize: 12, fill: "var(--muted)" }}
            />
            <YAxis
              tickFormatter={compact.format}
              width={56}
              tickLine={false}
              axisLine={false}
              allowDecimals={sales}
              tick={{ fontSize: 12, fill: "var(--muted)" }}
            />
            <Tooltip
              formatter={(value) => (sales ? money(value) : value)}
              cursor={{ fill: "var(--paper)" }}
            />
            {sales ? (
              <Area
                type="linear"
                dataKey="revenue"
                name="Сумма"
                isAnimationActive={false}
                strokeWidth={2.5}
                stroke="var(--accent)"
                fill="var(--tint)"
                fillOpacity={1}
                dot={{ r: 4, fill: "white" }}
              />
            ) : (
              <Bar
                dataKey="orders"
                name="Заказов"
                maxBarSize={46}
                fill="var(--accent)"
                isAnimationActive={false}
                radius={[5, 5, 0, 0]}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <details className="mt-3">
        <summary className="text-[var(--accent)]">Данные по месяцам</summary>
        {data.map((point, i) => (
          <div className="row py-1" key={i}>
            {point.month}
            <strong>{sales ? money(point.revenue) : point.orders}</strong>
          </div>
        ))}
      </details>
    </>
  );
}
export function OrderBreakdown({ counts }) {
  const total = Object.values(counts).reduce((n, value) => n + value, 0);
  return (
    <ul>
      {Object.entries(statuses).map(([key, name]) => (
        <li
          className="row py-4 border-b border-[var(--line)] last:border-none"
          key={key}
        >
          <Badge tone={key}>{name}</Badge>
          <div className="actions">
            <span className="muted">
              {total ? Math.round((counts[key] / total) * 100) + "%" : "—"}
            </span>
            <strong className="min-w-9 text-right">{counts[key]}</strong>
          </div>
        </li>
      ))}
    </ul>
  );
}
export function CategorySales({ data }) {
  if (!data.length) return <p className="empty">Нет данных о продажах</p>;
  const max = Math.max(...data.map((c) => c.sales), 1);
  return (
    <ol className="stack mt-5">
      {data.map((category, i) => (
        <li key={i}>
          <div className="row">
            {category.name}
            <strong>{money(category.sales)}</strong>
          </div>
          <div className="track">
            <div style={{ width: (category.sales / max) * 100 + "%" }} />
          </div>
        </li>
      ))}
    </ol>
  );
}
