"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MonthlyIncomeExpense } from "@/lib/calculations";

interface IncomeExpenseChartProps {
  series: MonthlyIncomeExpense[];
}

export default function IncomeExpenseChart({ series }: IncomeExpenseChartProps) {
  const data = series.map((item) => ({
    name: `${item.month}월`,
    수입: item.income,
    지출: item.expense,
  }));

  return (
    <section className="card h-full">
      <h2 className="text-base font-semibold text-foreground">월별 수입/지출</h2>
      <p className="mt-1 text-sm text-muted">최근 6개월 추이</p>
      <div className="mt-4 h-[260px] w-full">
        {data.every((d) => d.수입 === 0 && d.지출 === 0) ? (
          <div className="chart-placeholder h-full">표시할 데이터가 없습니다.</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5eaf0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis
                tick={{ fontSize: 11 }}
                tickFormatter={(v) => `${Math.round(v / 10000) / 100}`}
                width={40}
              />
              <Tooltip
                formatter={(value) =>
                  `${Number(value).toLocaleString("ko-KR")}원`
                }
              />
              <Legend />
              <Bar dataKey="수입" fill="#0d9488" radius={[6, 6, 0, 0]} />
              <Bar dataKey="지출" fill="#dc2626" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
