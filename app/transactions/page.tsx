"use client";

import PageHeader from "@/components/common/PageHeader";
import TransactionList from "@/components/transactions/TransactionList";
import TransactionForm from "@/components/transactions/TransactionForm";
import { useFinance } from "@/context/FinanceContext";

export default function TransactionsPage() {
  const { ready, transactions } = useFinance();

  return (
    <div className="space-y-6">
      <PageHeader
        title="거래내역"
        description="수입·지출·저축·투자 전체 기록을 확인합니다."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        {ready ? (
          <TransactionList
            transactions={transactions}
            title="전체 거래내역"
            showViewAll={false}
          />
        ) : (
          <div className="card py-10 text-center text-sm text-muted">불러오는 중...</div>
        )}
        <section className="card h-fit">
          <h3 className="mb-4 text-base font-semibold">기록 추가</h3>
          <TransactionForm />
        </section>
      </div>
    </div>
  );
}
