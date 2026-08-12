import type { Asset, Liability, Transaction } from "@/types/finance";

/** 한국 원화 표시 (예: 1,234,567) */
export function formatCurrency(amount: number): string {
  return Math.round(amount).toLocaleString("ko-KR");
}

/** 원화 + '원' 접미사 */
export function formatWon(amount: number): string {
  return `${formatCurrency(amount)}원`;
}

/** YYYY-MM-DD → M/D */
export function formatShortDate(date: string): string {
  const [, month, day] = date.split("-");
  return `${Number(month)}/${Number(day)}`;
}

/** YYYY-MM-DD → YYYY년 M월 */
export function formatYearMonth(year: number, month: number): string {
  return `${year}년 ${month}월`;
}

export function sortTransactionsByDateDesc(
  transactions: Transaction[]
): Transaction[] {
  return [...transactions].sort((a, b) => b.date.localeCompare(a.date));
}

export function filterTransactionsByType(
  transactions: Transaction[],
  type: Transaction["type"]
): Transaction[] {
  return transactions.filter((t) => t.type === type);
}

export type { Asset, Liability, Transaction };
