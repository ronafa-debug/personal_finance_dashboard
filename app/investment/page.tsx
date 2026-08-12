"use client";

import PageHeader from "@/components/common/PageHeader";
import TransactionForm from "@/components/transactions/TransactionForm";
import TransactionList from "@/components/transactions/TransactionList";
import { useFinance } from "@/context/FinanceContext";
import { filterTransactionsByType } from "@/lib/format";

export default function InvestmentPage() {
  const { ready, transactions } = useFinance();
  const items = filterTransactionsByType(transactions, "investment");

  return (
    <div className="space-y-6">
      <PageHeader
        title="투자"
        description="주식, ETF, 채권 등 투자를 기록합니다. 투자는 자산 형성 행위로 구분됩니다."
        accent="investment"
      />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="card">
          <h3 className="mb-4 text-base font-semibold">투자 등록</h3>
          <TransactionForm defaultType="investment" lockType />
        </section>
        {ready ? (
          <TransactionList
            transactions={items}
            title="투자 관련 거래"
            showViewAll={false}
          />
        ) : (
          <div className="card py-10 text-center text-sm text-muted">불러오는 중...</div>
        )}
      </div>
    </div>
  );
}
