"use client";

import { useState } from "react";
import PageHeader from "@/components/common/PageHeader";
import AssetForm from "@/components/assets/AssetForm";
import Modal from "@/components/common/Modal";
import { useFinance } from "@/context/FinanceContext";
import { formatWon } from "@/lib/format";
import { calcTotalAssets } from "@/lib/calculations";
import type { Asset } from "@/types/finance";

export default function AssetsPage() {
  const { ready, assets, deleteAsset } = useFinance();
  const [editing, setEditing] = useState<Asset | null>(null);
  const total = calcTotalAssets(assets);

  return (
    <div className="space-y-6">
      <PageHeader
        title="자산"
        description="현재 보유 중인 자산을 유형별로 관리합니다."
        accent="asset"
      />

      <div className="card flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-muted">총자산</p>
          <p className="mt-1 text-2xl font-bold text-asset">{formatWon(total)}</p>
        </div>
        <p className="text-sm text-muted">{assets.length}개 자산</p>
      </div>

      <div className="card overflow-hidden p-0">
        {!ready ? (
          <p className="px-4 py-10 text-center text-sm text-muted">불러오는 중...</p>
        ) : assets.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <p className="text-sm font-medium">아직 기록된 내역이 없습니다.</p>
            <p className="mt-1 text-sm text-muted">+ 첫 번째 기록을 추가해보세요.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-border bg-background text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">자산명</th>
                  <th className="px-4 py-3 font-medium">유형</th>
                  <th className="px-4 py-3 text-right font-medium">현재가치</th>
                  <th className="px-4 py-3 font-medium">메모</th>
                  <th className="px-4 py-3 text-right font-medium">관리</th>
                </tr>
              </thead>
              <tbody>
                {assets.map((asset) => (
                  <tr key={asset.id} className="border-b border-border last:border-b-0">
                    <td className="px-4 py-3 font-medium text-foreground">{asset.name}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-lg bg-asset-bg px-2 py-1 text-xs font-medium text-asset">
                        {asset.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums text-asset">
                      {formatWon(asset.value)}
                    </td>
                    <td className="px-4 py-3 text-muted">{asset.memo || "—"}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setEditing(asset)}
                        className="mr-2 text-xs text-muted hover:underline"
                      >
                        수정
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm("이 자산을 삭제할까요?")) return;
                          try {
                            await deleteAsset(asset.id);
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
        <h3 className="mb-4 text-base font-semibold">자산 등록</h3>
        <AssetForm />
      </section>

      <Modal
        open={!!editing}
        title="자산 수정"
        onClose={() => setEditing(null)}
      >
        {editing && (
          <AssetForm
            initial={editing}
            submitLabel="수정 저장"
            onSuccess={() => setEditing(null)}
          />
        )}
      </Modal>
    </div>
  );
}
