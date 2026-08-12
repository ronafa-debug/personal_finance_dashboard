"use client";

import SummaryCards from "@/components/dashboard/SummaryCards";
import AssetSummary from "@/components/dashboard/AssetSummary";
import MonthlySummary from "@/components/dashboard/MonthlySummary";
import ExpenseChart from "@/components/dashboard/ExpenseChart";
import AssetChart from "@/components/dashboard/AssetChart";
import NetWorthChart from "@/components/dashboard/NetWorthChart";
import IncomeExpenseChart from "@/components/dashboard/IncomeExpenseChart";
import TransactionList from "@/components/transactions/TransactionList";
import { useFinance } from "@/context/FinanceContext";
import {
  calcAssetBreakdown,
  calcDashboardSummary,
  calcExpenseByCategory,
  calcMonthlyIncomeExpenseSeries,
  calcMonthlySummary,
  filterByMonth,
} from "@/lib/calculations";
import { formatYearMonth } from "@/lib/format";

export default function DashboardView() {
  const {
    ready,
    error,
    transactions,
    assets,
    liabilities,
    netWorthHistory,
    selectedYear,
    selectedMonth,
    shiftMonth,
    refresh,
  } = useFinance();

  if (!ready) {
    return (
      <div className="card py-16 text-center text-sm text-muted">
        데이터를 불러오는 중...
      </div>
    );
  }

  if (error) {
    return (
      <div className="card space-y-3 py-10 text-center">
        <p className="text-sm font-medium text-expense">데이터 로드 실패</p>
        <p className="text-sm text-muted">{error}</p>
        <p className="text-xs text-muted">
          schema.sql 실행 여부와 Supabase 키를 확인하세요.
        </p>
        <button
          type="button"
          onClick={() => void refresh()}
          className="rounded-xl bg-sidebar px-4 py-2 text-sm text-white"
        >
          다시 시도
        </button>
      </div>
    );
  }

  const monthLabel = formatYearMonth(selectedYear, selectedMonth);
  const summary = calcDashboardSummary(
    transactions,
    assets,
    liabilities,
    selectedYear,
    selectedMonth
  );
  const monthly = calcMonthlySummary(transactions, selectedYear, selectedMonth);
  const breakdown = calcAssetBreakdown(assets);
  const monthTransactions = filterByMonth(
    transactions,
    selectedYear,
    selectedMonth
  );
  const expenseCategories = calcExpenseByCategory(monthTransactions);
  const incomeExpenseSeries = calcMonthlyIncomeExpenseSeries(
    transactions,
    selectedYear,
    selectedMonth,
    6
  );

  return (
    <div className="space-y-6">
      <SummaryCards
        totalAssets={summary.totalAssets}
        netWorth={summary.netWorth}
        monthIncome={summary.monthIncome}
        monthExpense={summary.monthExpense}
        monthLabel={monthLabel}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <AssetSummary
          breakdown={breakdown}
          totalLiabilities={summary.totalLiabilities}
          netWorth={summary.netWorth}
        />
        <MonthlySummary
          summary={monthly}
          onPrev={() => shiftMonth(-1)}
          onNext={() => shiftMonth(1)}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <IncomeExpenseChart series={incomeExpenseSeries} />
        <ExpenseChart categories={expenseCategories} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <AssetChart breakdown={breakdown} />
        <NetWorthChart history={netWorthHistory} />
      </div>

      <TransactionList transactions={transactions} limit={8} />
    </div>
  );
}
