"use client";

import { useState } from "react";
import PageHeader from "@/components/common/PageHeader";
import LiabilityForm from "@/components/liabilities/LiabilityForm";
import Modal from "@/components/common/Modal";
import { useFinance } from "@/context/FinanceContext";
import { formatWon } from "@/lib/format";
import { calcTotalLiabilities } from "@/lib/calculations";
import type { Liability } from "@/types/finance";

export default function LiabilitiesPage() {
  const { ready, liabilities, deleteLiability } = useFinance();
  const [editing, setEditing] = useState<Liability | null>(null);
  const total = calcTotalLiabilities(liabilities);

  return (
    <div className="space-y-6">
      <PageHeader
        title="부채"
        description="대출, 카드 미결제 등 부채 잔액을 관리합니다."
        accent="liability"
      />

      <div className="card flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-muted">총부채</p>
          <p className="mt-1 text-2xl font-bold text-expense">{formatWon(total)}</p>
        </div>
        <p className="text-sm text-muted">{liabilities.length}건</p>
      </div>

      <div className="card overflow-hidden p-0">
        {!ready ? (
          <p className="px-4 py-10 text-center text-sm text-muted">불러오는 중...</p>
        ) : liabilities.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <p className="text-sm font-medium">아직 기록된 내역이 없습니다.</p>
            <p className="mt-1 text-sm text-muted">+ 첫 번째 기록을 추가해보세요.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-border bg-background text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">부채명</th>
                  <th className="px-4 py-3 font-medium">유형</th>
                  <th className="px-4 py-3 text-right font-medium">잔액</th>
                  <th className="px-4 py-3 font-medium">메모</th>
                  <th className="px-4 py-3 text-right font-medium">관리</th>
                </tr>
              </thead>
              <tbody>
                {liabilities.map((item) => (
                  <tr key={item.id} className="border-b border-border last:border-b-0">
                    <td className="px-4 py-3 font-medium text-foreground">{item.name}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-lg bg-liability-bg px-2 py-1 text-xs font-medium text-liability">
                        {item.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums text-expense">
                      {formatWon(item.balance)}
                    </td>
                    <td className="px-4 py-3 text-muted">{item.memo || "—"}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setEditing(item)}
                        className="mr-2 text-xs text-muted hover:underline"
                      >
                        수정
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm("이 부채를 삭제할까요?")) return;
                          try {
                            await deleteLiability(item.id);
                          } catch (err) {
                            window.alert(
                              err instanceof Error
                                ? err.message
                                : "삭제에 실패했습니다."
                            );
                          }
                        }}
                        className="text-xs text-expense hover:underline"
                      >
                        삭제
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <section className="card">
        <h3 className="mb-4 text-base font-semibold">부채 등록</h3>
        <LiabilityForm />
      </section>

      <Modal
        open={!!editing}
        title="부채 수정"
        onClose={() => setEditing(null)}
      >
        {editing && (
          <LiabilityForm
            initial={editing}
            submitLabel="수정 저장"
            onSuccess={() => setEditing(null)}
          />
        )}
      </Modal>
    </div>
  );
}
