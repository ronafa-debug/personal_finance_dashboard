"use client";

import PageHeader from "@/components/common/PageHeader";
import TransactionForm from "@/components/transactions/TransactionForm";
import TransactionList from "@/components/transactions/TransactionList";
import { useFinance } from "@/context/FinanceContext";
import { filterTransactionsByType } from "@/lib/format";

export default function SavingsPage() {
  const { ready, transactions } = useFinance();
  const items = filterTransactionsByType(transactions, "saving");

  return (
    <div className="space-y-6">
      <PageHeader
        title="저축"
        description="예금, 적금, CMA 등 저축을 기록합니다. 저축은 생활지출과 구분됩니다."
        accent="saving"
      />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="card">
          <h3 className="mb-4 text-base font-semibold">저축 등록</h3>
          <TransactionForm defaultType="saving" lockType />
        </section>
        {ready ? (
          <TransactionList
            transactions={items}
            title="저축 관련 거래"
            showViewAll={false}
          />
        ) : (
          <div className="card py-10 text-center text-sm text-muted">불러오는 중...</div>
        )}
      </div>
    </div>
  );
}
