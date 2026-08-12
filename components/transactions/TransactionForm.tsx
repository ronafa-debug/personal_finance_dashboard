"use client";

import { useEffect, useMemo, useState } from "react";
import Button from "@/components/common/Button";
import { useFinance } from "@/context/FinanceContext";
import type { PaymentMethod, Transaction, TransactionType } from "@/types/finance";
import {
  todayDateString,
  toTransactionPayload,
  validateTransactionInput,
} from "@/lib/validators";

interface TransactionFormProps {
  defaultType?: TransactionType;
  initial?: Transaction | null;
  lockType?: boolean;
  onSuccess?: () => void;
  submitLabel?: string;
}

const typeOptions: { value: TransactionType; label: string; color: string }[] = [
  { value: "income", label: "수입", color: "border-income text-income bg-income-bg" },
  { value: "expense", label: "지출", color: "border-expense text-expense bg-expense-bg" },
  { value: "saving", label: "저축", color: "border-saving text-saving bg-saving-bg" },
  {
    value: "investment",
    label: "투자",
    color: "border-investment text-investment bg-investment-bg",
  },
];

const categoriesByType: Record<TransactionType, string[]> = {
  income: ["급여", "사업소득", "부수입", "기타수입"],
  expense: ["식비", "주거", "교통", "교육", "쇼핑", "통신", "보험", "의료", "기타"],
  saving: ["예금", "적금", "CMA", "기타"],
  investment: ["국내주식", "해외주식", "ETF", "채권", "기타"],
};

const paymentMethods: PaymentMethod[] = [
  "신용카드",
  "체크카드",
  "현금",
  "계좌이체",
  "기타",
];

export default function TransactionForm({
  defaultType = "expense",
  initial = null,
  lockType = false,
  onSuccess,
  submitLabel = "저장하기",
}: TransactionFormProps) {
  const { addTransaction, updateTransaction } = useFinance();
  const [type, setType] = useState<TransactionType>(initial?.type ?? defaultType);
  const [date, setDate] = useState(initial?.date ?? todayDateString());
  const [category, setCategory] = useState(
    initial?.category ?? categoriesByType[initial?.type ?? defaultType][0]
  );
  const [description, setDescription] = useState(initial?.description ?? "");
  const [amount, setAmount] = useState(
    initial ? String(initial.amount) : ""
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | "">(
    initial?.paymentMethod ?? "신용카드"
  );
  const [currentValue, setCurrentValue] = useState(
    initial?.currentValue != null ? String(initial.currentValue) : ""
  );
  const [memo, setMemo] = useState(initial?.memo ?? "");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!initial) {
      setCategory(categoriesByType[type][0]);
    }
  }, [type, initial]);

  const categoryLabel = useMemo(() => {
    if (type === "saving") return "상품";
    if (type === "investment") return "자산 유형";
    return "카테고리";
  }, [type]);

  const descriptionLabel = useMemo(() => {
    if (type === "saving") return "상품명";
    if (type === "investment") return "자산명";
    return "내용";
  }, [type]);

  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const input = {
      type,
      date,
      category,
      description,
      amount,
      paymentMethod,
      currentValue,
      memo,
    };
    const validationError = validateTransactionInput(input);
    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = toTransactionPayload(input);
    setSaving(true);
    setError(null);
    try {
      if (initial) {
        await updateTransaction(initial.id, payload);
      } else {
        await addTransaction(payload);
        setDescription("");
        setAmount("");
        setCurrentValue("");
        setMemo("");
        setDate(todayDateString());
      }
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "저장에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      {!lockType && (
        <div>
          <p className="mb-2 text-sm font-medium text-foreground">무엇을 기록할까요?</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {typeOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setType(option.value)}
                className={`rounded-xl border-2 px-3 py-2.5 text-sm font-semibold transition-colors ${
                  type === option.value
                    ? option.color
                    : "border-border bg-surface text-muted hover:bg-background"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium text-foreground">날짜</span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 outline-none focus:border-asset"
          />
        </label>

        <label className="block text-sm">
          <span className="mb-1.5 block font-medium text-foreground">
            {categoryLabel}
          </span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 outline-none focus:border-asset"
          >
            {categoriesByType[type].map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block text-sm">
        <span className="mb-1.5 block font-medium text-foreground">
          {descriptionLabel}
        </span>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={
            type === "expense"
              ? "가족 외식"
              : type === "income"
                ? "8월 급여"
                : type === "saving"
                  ? "정기적금"
                  : "ETF"
          }
          className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 outline-none focus:border-asset"
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium text-foreground">
            {type === "investment" ? "투자금액" : "금액"}
          </span>
          <input
            type="number"
            min="0"
            step="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0"
            className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 outline-none focus:border-asset"
          />
        </label>

        {type === "expense" && (
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-foreground">결제수단</span>
            <select
              value={paymentMethod}
              onChange={(e) =>
                setPaymentMethod(e.target.value as PaymentMethod)
              }
              className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 outline-none focus:border-asset"
            >
              {paymentMethods.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
          </label>
        )}

        {type === "investment" && (
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-foreground">현재가치</span>
            <input
              type="number"
              min="0"
              step="1"
              value={currentValue}
              onChange={(e) => setCurrentValue(e.target.value)}
              placeholder="0"
              className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 outline-none focus:border-asset"
            />
          </label>
        )}
      </div>

      <label className="block text-sm">
        <span className="mb-1.5 block font-medium text-foreground">메모</span>
        <textarea
          rows={3}
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          placeholder="선택 입력"
          className="w-full resize-none rounded-xl border border-border bg-surface px-3 py-2.5 outline-none focus:border-asset"
        />
      </label>

      {error && (
        <p className="rounded-xl bg-expense-bg px-3 py-2 text-sm text-expense">
          {error}
        </p>
      )}

      <Button type="submit" className="w-full" size="lg" disabled={saving}>
        {saving ? "저장 중..." : submitLabel}
      </Button>
    </form>
  );
}
