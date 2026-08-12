"use client";

import { useState } from "react";
import Button from "@/components/common/Button";
import { useFinance } from "@/context/FinanceContext";
import type { Asset, AssetType } from "@/types/finance";
import { toAssetPayload, validateAssetInput } from "@/lib/validators";

const assetTypes: AssetType[] = [
  "현금",
  "예금",
  "적금",
  "국내주식",
  "해외주식",
  "ETF",
  "채권",
  "부동산",
  "자동차",
  "기타",
];

interface AssetFormProps {
  initial?: Asset | null;
  onSuccess?: () => void;
  submitLabel?: string;
}

export default function AssetForm({
  initial = null,
  onSuccess,
  submitLabel = "자산 저장하기",
}: AssetFormProps) {
  const { addAsset, updateAsset } = useFinance();
  const [name, setName] = useState(initial?.name ?? "");
  const [type, setType] = useState<AssetType>(initial?.type ?? "예금");
  const [value, setValue] = useState(initial ? String(initial.value) : "");
  const [memo, setMemo] = useState(initial?.memo ?? "");
  const [error, setError] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const input = { name, type, value, memo };
    const validationError = validateAssetInput(input);
    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = toAssetPayload(input);
    setSaving(true);
    setError(null);
    try {
      if (initial) {
        await updateAsset(initial.id, payload);
      } else {
        await addAsset(payload);
        setName("");
        setValue("");
        setMemo("");
        setType("예금");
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
          <span className="mb-1.5 block font-medium">자산명</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="예: 비상금 통장"
            className="w-full rounded-xl border border-border px-3 py-2.5 outline-none focus:border-asset"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium">자산유형</span>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as AssetType)}
            className="w-full rounded-xl border border-border px-3 py-2.5 outline-none focus:border-asset"
          >
            {assetTypes.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium">현재가치</span>
          <input
            type="number"
            min="0"
            value={value}
            onChange={(e) => setValue(e.target.value)}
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
