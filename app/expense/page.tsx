"use client";

import PageHeader from "@/components/common/PageHeader";
import TransactionForm from "@/components/transactions/TransactionForm";
import TransactionList from "@/components/transactions/TransactionList";
import { useFinance } from "@/context/FinanceContext";
import { filterTransactionsByType } from "@/lib/format";

export default function ExpensePage() {
  const { ready, transactions } = useFinance();
  const items = filterTransactionsByType(transactions, "expense");

  return (
    <div className="space-y-6">
      <PageHeader
        title="지출"
        description="식비, 주거, 교통 등 생활 지출을 기록합니다."
        accent="expense"
      />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="card">
          <h3 className="mb-4 text-base font-semibold">지출 등록</h3>
          <TransactionForm defaultType="expense" lockType />
        </section>
        {ready ? (
          <TransactionList
            transactions={items}
            title="지출 관련 거래"
            showViewAll={false}
          />
        ) : (
          <div className="card py-10 text-center text-sm text-muted">불러오는 중...</div>
        )}
      </div>
    </div>
  );
}
