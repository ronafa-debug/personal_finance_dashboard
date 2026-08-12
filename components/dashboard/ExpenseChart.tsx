"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { ExpenseCategoryShare } from "@/lib/calculations";

const COLORS = [
  "#dc2626",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#0d9488",
  "#2563eb",
  "#7c3aed",
  "#ec4899",
  "#64748b",
];

interface ExpenseChartProps {
  categories: ExpenseCategoryShare[];
}

export default function ExpenseChart({ categories }: ExpenseChartProps) {
  const data = categories.map((item) => ({
    name: item.category,
    value: item.amount,
    percentage: item.percentage,
  }));

  return (
    <section className="card h-full">
      <h2 className="text-base font-semibold text-foreground">지출 카테고리</h2>
      <p className="mt-1 text-sm text-muted">카테고리별 지출 비중</p>

      <div className="mt-4 h-[220px] w-full">
        {data.length === 0 ? (
          <div className="chart-placeholder h-full">아직 지출 내역이 없습니다.</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={2}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, _name, props) => [
                  `${Number(value).toLocaleString("ko-KR")}원`,
                  props.payload?.name,
                ]}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      {data.length > 0 && (
        <ul className="mt-2 grid grid-cols-2 gap-2 text-sm">
          {data.map((item, index) => (
            <li
              key={item.name}
              className="flex items-center justify-between rounded-lg bg-background px-3 py-2"
            >
              <span className="flex items-center gap-2 text-muted">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: COLORS[index % COLORS.length] }}
                />
                {item.name}
              </span>
              <span className="font-semibold">{item.percentage.toFixed(0)}%</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
