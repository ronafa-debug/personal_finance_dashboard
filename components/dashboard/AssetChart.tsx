"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { AssetBreakdown } from "@/lib/calculations";

const COLORS = ["#2563eb", "#ea580c", "#0d9488", "#64748b"];

interface AssetChartProps {
  breakdown: AssetBreakdown;
}

export default function AssetChart({ breakdown }: AssetChartProps) {
  const total = breakdown.total;
  const items = [
    { label: "현금/예금", value: breakdown.cashAndDeposit },
    { label: "투자", value: breakdown.investment },
    { label: "부동산", value: breakdown.realEstate },
    { label: "기타", value: breakdown.other },
  ]
    .filter((item) => item.value > 0)
    .map((item) => ({
      ...item,
      pct: total > 0 ? Math.round((item.value / total) * 100) : 0,
    }));

  return (
    <section className="card h-full">
      <h2 className="text-base font-semibold text-foreground">자산 구성</h2>
      <p className="mt-1 text-sm text-muted">현금·투자·부동산·기타 비율</p>

      <div className="mt-4 h-[220px] w-full">
        {items.length === 0 ? (
          <div className="chart-placeholder h-full">표시할 자산이 없습니다.</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={items}
                dataKey="value"
                nameKey="label"
                outerRadius={85}
                paddingAngle={2}
              >
                {items.map((entry, index) => (
                  <Cell
                    key={entry.label}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) =>
                  `${Number(value).toLocaleString("ko-KR")}원`
                }
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      <ul className="mt-2 space-y-2 text-sm">
        {items.map((item, index) => (
          <li key={item.label} className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-muted">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: COLORS[index % COLORS.length] }}
              />
              {item.label}
            </span>
            <div className="flex items-center gap-3">
              <div className="hidden h-2 w-24 overflow-hidden rounded-full bg-border sm:block">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${item.pct}%`,
                    background: COLORS[index % COLORS.length],
                  }}
                />
              </div>
              <span className="w-10 text-right font-semibold">{item.pct}%</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
