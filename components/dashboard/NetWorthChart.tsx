"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface NetWorthPoint {
  year: number;
  month: number;
  value: number;
}

interface NetWorthChartProps {
  history: NetWorthPoint[];
}

export default function NetWorthChart({ history }: NetWorthChartProps) {
  const data = history.map((item) => ({
    name: `${item.month}월`,
    순자산: item.value,
  }));

  return (
    <section className="card h-full">
      <h2 className="text-base font-semibold text-foreground">순자산 변화</h2>
      <p className="mt-1 text-sm text-muted">월별 순자산 추이</p>
      <div className="mt-4 h-[260px] w-full">
        {data.length === 0 ? (
          <div className="chart-placeholder h-full">표시할 데이터가 없습니다.</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5eaf0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis
                tick={{ fontSize: 11 }}
                tickFormatter={(v) => `${Math.round(v / 1_000_000)}M`}
                width={42}
              />
              <Tooltip
                formatter={(value) =>
                  `${Number(value).toLocaleString("ko-KR")}원`
                }
              />
              <Line
                type="monotone"
                dataKey="순자산"
                stroke="#059669"
                strokeWidth={2.5}
                dot={{ r: 3, fill: "#059669" }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
