"use client";

import PageHeader from "@/components/common/PageHeader";
import TransactionForm from "@/components/transactions/TransactionForm";
import TransactionList from "@/components/transactions/TransactionList";
import { useFinance } from "@/context/FinanceContext";
import { filterTransactionsByType } from "@/lib/format";

export default function IncomePage() {
  const { ready, transactions } = useFinance();
  const items = filterTransactionsByType(transactions, "income");

  return (
    <div className="space-y-6">
      <PageHeader
        title="수입"
        description="급여, 사업소득, 부수입 등 수입을 기록합니다."
        accent="income"
      />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="card">
          <h3 className="mb-4 text-base font-semibold">수입 등록</h3>
          <TransactionForm defaultType="income" lockType />
        </section>
        {ready ? (
          <TransactionList
            transactions={items}
            title="수입 관련 거래"
            showViewAll={false}
          />
        ) : (
          <div className="card py-10 text-center text-sm text-muted">불러오는 중...</div>
        )}
      </div>
    </div>
  );
}
