"use client";

import type { MonthlySummaryResult } from "@/lib/calculations";
import { formatWon, formatYearMonth } from "@/lib/format";

interface MonthlySummaryProps {
  summary: MonthlySummaryResult;
  onPrev: () => void;
  onNext: () => void;
}

export default function MonthlySummary({
  summary,
  onPrev,
  onNext,
}: MonthlySummaryProps) {
  const label = formatYearMonth(summary.year, summary.month);
  const rate = summary.savingInvestmentRate.toFixed(1);

  return (
    <section className="card h-full">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-foreground">월간 재무 현황</h2>
          <p className="mt-1 text-sm text-muted">선택한 월의 수입·지출·저축·투자</p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={onPrev}
            className="rounded-lg border border-border px-2 py-1 text-sm text-muted hover:bg-background"
            aria-label="이전 달"
          >
            ‹
          </button>
          <span className="min-w-[100px] text-center text-sm font-semibold">{label}</span>
          <button
            type="button"
            onClick={onNext}
            className="rounded-lg border border-border px-2 py-1 text-sm text-muted hover:bg-background"
            aria-label="다음 달"
          >
            ›
          </button>
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 sm:gap-4">
        <div className="rounded-xl bg-income-bg p-3">
          <dt className="text-xs font-medium text-income">수입</dt>
          <dd className="mt-1 text-base font-bold tabular-nums text-income sm:text-lg">
            {formatWon(summary.income)}
          </dd>
        </div>
        <div className="rounded-xl bg-expense-bg p-3">
          <dt className="text-xs font-medium text-expense">지출</dt>
          <dd className="mt-1 text-base font-bold tabular-nums text-expense sm:text-lg">
            {formatWon(summary.expense)}
          </dd>
        </div>
        <div className="rounded-xl bg-saving-bg p-3">
          <dt className="text-xs font-medium text-saving">저축</dt>
          <dd className="mt-1 text-base font-bold tabular-nums text-saving sm:text-lg">
            {formatWon(summary.saving)}
          </dd>
        </div>
        <div className="rounded-xl bg-investment-bg p-3">
          <dt className="text-xs font-medium text-investment">투자</dt>
          <dd className="mt-1 text-base font-bold tabular-nums text-investment sm:text-lg">
            {formatWon(summary.investment)}
          </dd>
        </div>
      </dl>

      <div className="mt-5 flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3">
        <span className="text-sm font-medium text-muted">저축+투자율</span>
        <span className="text-lg font-bold text-foreground">{rate}%</span>
      </div>
    </section>
  );
}
