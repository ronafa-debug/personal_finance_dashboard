"use client";

import { useState } from "react";
import Button from "@/components/common/Button";
import { useFinance } from "@/context/FinanceContext";
import type { Liability, LiabilityType } from "@/types/finance";
import { toLiabilityPayload, validateLiabilityInput } from "@/lib/validators";

const liabilityTypes: LiabilityType[] = [
  "주택담보대출",
  "신용대출",
  "자동차대출",
  "카드미결제",
  "기타",
];

interface LiabilityFormProps {
  initial?: Liability | null;
  onSuccess?: () => void;
  submitLabel?: string;
}

export default function LiabilityForm({
  initial = null,
  onSuccess,
  submitLabel = "부채 저장하기",
}: LiabilityFormProps) {
  const { addLiability, updateLiability } = useFinance();
  const [name, setName] = useState(initial?.name ?? "");
  const [type, setType] = useState<LiabilityType>(
    initial?.type ?? "신용대출"
  );
  const [balance, setBalance] = useState(
    initial ? String(initial.balance) : ""
  );
  const [memo, setMemo] = useState(initial?.memo ?? "");
  const [error, setError] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const input = { name, type, balance, memo };
    const validationError = validateLiabilityInput(input);
    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = toLiabilityPayload(input);
    setSaving(true);
    setError(null);
    try {
      if (initial) {
        await updateLiability(initial.id, payload);
      } else {
        await addLiability(payload);
        setName("");
        setBalance("");
        setMemo("");
        setType("신용대출");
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
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium">부채명</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="예: 신용대출"
            className="w-full rounded-xl border border-border px-3 py-2.5 outline-none focus:border-asset"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium">부채유형</span>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as LiabilityType)}
            className="w-full rounded-xl border border-border px-3 py-2.5 outline-none focus:border-asset"
          >
            {liabilityTypes.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium">잔액</span>
          <input
            type="number"
            min="0"
            value={balance}
            onChange={(e) => setBalance(e.target.value)}
            placeholder="0"
            className="w-full rounded-xl border border-border px-3 py-2.5 outline-none focus:border-asset"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium">메모</span>
          <input
            type="text"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            placeholder="선택 입력"
            className="w-full rounded-xl border border-border px-3 py-2.5 outline-none focus:border-asset"
          />
        </label>
      </div>

      {error && (
        <p className="rounded-xl bg-expense-bg px-3 py-2 text-sm text-expense">
          {error}
        </p>
      )}

      <Button type="submit" disabled={saving}>
        {saving ? "저장 중..." : submitLabel}
      </Button>
    </form>
  );
}
