import type { AssetBreakdown } from "@/lib/calculations";
import { formatWon } from "@/lib/format";

interface AssetSummaryProps {
  breakdown: AssetBreakdown;
  totalLiabilities: number;
  netWorth: number;
}

export default function AssetSummary({
  breakdown,
  totalLiabilities,
  netWorth,
}: AssetSummaryProps) {
  const rows = [
    { label: "현금/예금", value: breakdown.cashAndDeposit },
    { label: "투자자산", value: breakdown.investment },
    { label: "부동산", value: breakdown.realEstate },
    { label: "기타자산", value: breakdown.other },
  ];

  return (
    <section className="card h-full">
      <h2 className="text-base font-semibold text-foreground">자산 현황</h2>
      <p className="mt-1 text-sm text-muted">보유 자산 구성 요약</p>

      <ul className="mt-5 space-y-3">
        {rows.map((row) => (
          <li key={row.label} className="flex items-center justify-between text-sm">
            <span className="text-muted">{row.label}</span>
            <span className="font-semibold tabular-nums text-foreground">
              {formatWon(row.value)}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-5 space-y-2 border-t border-border pt-4">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-asset">총자산</span>
          <span className="font-bold tabular-nums text-asset">
            {formatWon(breakdown.total)}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-liability">부채</span>
          <span className="font-bold tabular-nums text-liability">
            {formatWon(totalLiabilities)}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-networth">순자산</span>
          <span className="font-bold tabular-nums text-networth">
            {formatWon(netWorth)}
          </span>
        </div>
      </div>
    </section>
  );
}
