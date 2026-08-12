import { formatCurrency } from "@/lib/format";

interface SummaryCardsProps {
  totalAssets: number;
  netWorth: number;
  monthIncome: number;
  monthExpense: number;
  monthLabel: string;
}

export default function SummaryCards({
  totalAssets,
  netWorth,
  monthIncome,
  monthExpense,
  monthLabel,
}: SummaryCardsProps) {
  const cards = [
    {
      label: "총자산",
      value: formatCurrency(totalAssets),
      hint: "보유 자산 합계",
      accent: "text-asset",
      bg: "bg-asset-bg",
    },
    {
      label: "순자산",
      value: formatCurrency(netWorth),
      hint: "총자산 − 총부채",
      accent: "text-networth",
      bg: "bg-emerald-50",
    },
    {
      label: "이번 달 수입",
      value: formatCurrency(monthIncome),
      hint: monthLabel,
      accent: "text-income",
      bg: "bg-income-bg",
    },
    {
      label: "이번 달 지출",
      value: formatCurrency(monthExpense),
      hint: monthLabel,
      accent: "text-expense",
      bg: "bg-expense-bg",
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <article key={card.label} className="card">
          <div className="flex items-start justify-between">
            <p className="text-sm font-medium text-muted">{card.label}</p>
            <span
              className={`rounded-lg px-2 py-1 text-xs font-medium ${card.bg} ${card.accent}`}
            >
              KRW
            </span>
          </div>
          <p className={`mt-3 text-2xl font-bold tracking-tight ${card.accent}`}>
            {card.value}
            <span className="ml-1 text-sm font-medium text-muted">원</span>
          </p>
          {card.hint && <p className="mt-2 text-xs text-muted">{card.hint}</p>}
        </article>
      ))}
    </section>
  );
}
