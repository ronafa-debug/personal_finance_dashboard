"use client";

import Link from "next/link";
import TransactionItem from "./TransactionItem";
import type { Transaction } from "@/types/finance";
import { sortTransactionsByDateDesc } from "@/lib/format";

interface TransactionListProps {
  transactions: Transaction[];
  title?: string;
  showViewAll?: boolean;
  limit?: number;
}

export default function TransactionList({
  transactions,
  title = "최근 거래내역",
  showViewAll = true,
  limit,
}: TransactionListProps) {
  const sorted = sortTransactionsByDateDesc(transactions);
  const items = typeof limit === "number" ? sorted.slice(0, limit) : sorted;

  return (
    <section className="card">
      <div className="mb-2 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-foreground">{title}</h2>
          <p className="mt-1 text-sm text-muted">
            {items.length > 0
              ? `${items.length}건의 기록`
              : "최근 기록된 거래"}
          </p>
        </div>
        {showViewAll && (
          <Link
            href="/transactions"
            className="shrink-0 text-sm font-medium text-asset hover:underline"
          >
            전체 보기
          </Link>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-border bg-background px-4 py-10 text-center">
          <p className="text-sm font-medium text-foreground">
            아직 기록된 내역이 없습니다.
          </p>
          <p className="mt-1 text-sm text-muted">
            + 첫 번째 기록을 추가해보세요.
          </p>
        </div>
      ) : (
        <ul className="mt-2">
          {items.map((item) => (
            <TransactionItem key={item.id} transaction={item} />
          ))}
        </ul>
      )}
    </section>
  );
}
