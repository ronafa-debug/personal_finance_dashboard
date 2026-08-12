"use client";

import { useState } from "react";
import type { Transaction } from "@/types/finance";
import { formatCurrency, formatShortDate } from "@/lib/format";
import { useFinance } from "@/context/FinanceContext";
import Modal from "@/components/common/Modal";
import TransactionForm from "./TransactionForm";

interface TransactionItemProps {
  transaction: Transaction;
}

const typeStyles: Record<
  Transaction["type"],
  { label: string; badge: string; amount: string }
> = {
  income: {
    label: "수입",
    badge: "bg-income-bg text-income",
    amount: "text-income",
  },
  expense: {
    label: "지출",
    badge: "bg-expense-bg text-expense",
    amount: "text-expense",
  },
  saving: {
    label: "저축",
    badge: "bg-saving-bg text-saving",
    amount: "text-saving",
  },
  investment: {
    label: "투자",
    badge: "bg-investment-bg text-investment",
    amount: "text-investment",
  },
};

function formatAmount(type: Transaction["type"], amount: number) {
  const formatted = formatCurrency(amount);
  if (type === "expense") return `-${formatted}`;
  if (type === "income") return `+${formatted}`;
  return formatted;
}

export default function TransactionItem({ transaction }: TransactionItemProps) {
  const { deleteTransaction } = useFinance();
  const [editing, setEditing] = useState(false);
  const style = typeStyles[transaction.type];

  const handleDelete = async () => {
    if (!window.confirm("이 거래를 삭제할까요?")) return;
    try {
      await deleteTransaction(transaction.id);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "삭제에 실패했습니다.");
    }
  };

  return (
    <>
      <li className="flex items-center gap-3 border-b border-border px-1 py-3 last:border-b-0 sm:gap-4">
        <div className="w-12 shrink-0 text-sm text-muted">
          {formatShortDate(transaction.date)}
        </div>
        <span className={`rounded-lg px-2 py-1 text-xs font-medium ${style.badge}`}>
          {style.label}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">
            {transaction.description}
          </p>
          <p className="text-xs text-muted">{transaction.category}</p>
        </div>
        <p className={`shrink-0 text-sm font-bold tabular-nums ${style.amount}`}>
          {formatAmount(transaction.type, transaction.amount)}
        </p>
        <div className="flex shrink-0 gap-1">
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="rounded-lg px-2 py-1 text-xs text-muted hover:bg-background"
          >
            수정
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="rounded-lg px-2 py-1 text-xs text-expense hover:bg-expense-bg"
          >
            삭제
          </button>
        </div>
      </li>

      <Modal
        open={editing}
        title="거래 수정"
        onClose={() => setEditing(false)}
      >
        <TransactionForm
          initial={transaction}
          lockType
          submitLabel="수정 저장"
          onSuccess={() => setEditing(false)}
        />
      </Modal>
    </>
  );
}
