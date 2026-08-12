"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useFinance } from "@/context/FinanceContext";
import {
  applyUpdatePatch,
  createToPayload,
  summarizeAction,
  type ChatAction,
} from "@/lib/gemini/chatActions";
import {
  buildFinanceChatContext,
  type ChatMode,
} from "@/lib/gemini/financeContext";
import { formatYearMonth } from "@/lib/format";
import Button from "@/components/common/Button";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface PendingMutation {
  id: string;
  reply: string;
  actions: ChatAction[];
}

const ANALYSIS_PROMPT =
  "이번 달 지출을 카테고리 비중 중심으로 분석하고, 과다 지출이 의심되는 영역과 실천 가능한 절약 팁 3가지를 알려주세요.";

function typeLabel(type: string) {
  if (type === "income") return "수입";
  if (type === "expense") return "지출";
  if (type === "saving") return "저축";
  if (type === "investment") return "투자";
  return type;
}

export default function FinanceChatbot() {
  const {
    ready,
    transactions,
    assets,
    liabilities,
    selectedYear,
    selectedMonth,
    isGuest,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useFinance();

  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<ChatMode>("general");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingMutation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "안녕하세요. 재무 코치입니다.\n예: 「수입 30만원 추가해줘」, 「오늘 식비 1만2천원 기록」, 「저 지출 삭제해줘」처럼 말하면 가계부 기록·수정·삭제도 도와드립니다.",
    },
  ]);

  const listRef = useRef<HTMLDivElement>(null);

  const financeContext = useMemo(() => {
    if (!ready) return null;
    return buildFinanceChatContext(
      transactions,
      assets,
      liabilities,
      selectedYear,
      selectedMonth,
      isGuest
    );
  }, [
    ready,
    transactions,
    assets,
    liabilities,
    selectedYear,
    selectedMonth,
    isGuest,
  ]);

  const monthLabel = formatYearMonth(selectedYear, selectedMonth);

  useEffect(() => {
    if (!open) return;
    listRef.current?.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, open, loading, pending]);

  const appendAssistant = (content: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        role: "assistant",
        content,
      },
    ]);
  };

  const sendMessage = async (content: string, overrideMode?: ChatMode) => {
    const trimmed = content.trim();
    if (!trimmed || loading || applying || pending) return;

    const activeMode = overrideMode ?? mode;
    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: activeMode,
          financeContext,
          messages: nextMessages
            .filter((m) => m.id !== "welcome")
            .map(({ role, content: text }) => ({ role, content: text })),
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        actions?: ChatAction[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "요청에 실패했습니다.");
      }

      const reply = data.reply || "응답이 비어 있습니다.";
      const actions = Array.isArray(data.actions) ? data.actions : [];

      if (actions.length > 0) {
        setPending({
          id: `p-${Date.now()}`,
          reply,
          actions,
        });
        appendAssistant(
          `${reply}\n\n아래 변경을 가계부에 반영할까요? (적용을 눌러야 저장됩니다)`
        );
      } else {
        appendAssistant(reply);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "챗봇 요청에 실패했습니다.";
      setError(message);
      appendAssistant(`오류: ${message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelPending = () => {
    if (!pending || applying) return;
    setPending(null);
    appendAssistant("변경을 취소했습니다. 가계부에는 반영되지 않았습니다.");
  };

  const handleApplyPending = async () => {
    if (!pending || applying) return;
    setApplying(true);
    setError(null);

    const results: string[] = [];

    try {
      for (const action of pending.actions) {
        if (action.op === "create") {
          await addTransaction(createToPayload(action));
          results.push(`✓ ${summarizeAction(action)}`);
          continue;
        }

        if (action.op === "update") {
          const existing = transactions.find((t) => t.id === action.id);
          if (!existing) {
            results.push(`✗ 수정 실패: 거래를 찾을 수 없습니다 (${action.id.slice(0, 8)}…)`);
            continue;
          }
          await updateTransaction(
            action.id,
            applyUpdatePatch(existing, action.patch)
          );
          results.push(
            `✓ 수정: ${typeLabel(existing.type)} ${existing.description}`
          );
          continue;
        }

        if (action.op === "delete") {
          const existing = transactions.find((t) => t.id === action.id);
          if (!existing) {
            results.push(`✗ 삭제 실패: 거래를 찾을 수 없습니다 (${action.id.slice(0, 8)}…)`);
            continue;
          }
          await deleteTransaction(action.id);
          results.push(
            `✓ 삭제: ${typeLabel(existing.type)} ${existing.description} (${existing.amount.toLocaleString("ko-KR")}원)`
          );
        }
      }

      setPending(null);
      appendAssistant(`반영 완료\n${results.join("\n")}`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "가계부 반영에 실패했습니다.";
      setError(message);
      appendAssistant(`반영 중 오류: ${message}`);
    } finally {
      setApplying(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleAnalyze = () => {
    setMode("expense_analysis");
    void sendMessage(ANALYSIS_PROMPT, "expense_analysis");
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-24 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-sidebar text-white shadow-lg hover:bg-sidebar-active lg:bottom-8 lg:right-8"
        aria-label={open ? "챗봇 닫기" : "재무 챗봇 열기"}
      >
        {open ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
          </svg>
        )}
      </button>

      {open && (
        <div className="fixed inset-x-3 bottom-24 z-40 flex max-h-[min(70vh,560px)] flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl sm:inset-x-auto sm:right-8 sm:bottom-28 sm:w-[400px] lg:bottom-24">
          <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-foreground">재무 코치</h2>
              <p className="mt-0.5 text-xs text-muted">
                Gemini · {monthLabel} · 기록 추가/수정/삭제 가능
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1.5 text-muted hover:bg-background"
              aria-label="닫기"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex gap-2 border-b border-border px-4 py-2">
            <button
              type="button"
              onClick={() => setMode("general")}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                mode === "general"
                  ? "bg-sidebar text-white"
                  : "bg-background text-muted hover:text-foreground"
              }`}
            >
              일반 상담
            </button>
            <button
              type="button"
              onClick={() => setMode("expense_analysis")}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                mode === "expense_analysis"
                  ? "bg-expense text-white"
                  : "bg-background text-muted hover:text-foreground"
              }`}
            >
              지출 분석
            </button>
          </div>

          {mode === "expense_analysis" && (
            <div className="border-b border-border bg-expense-bg/40 px-4 py-2">
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={loading || applying || !!pending}
                className="w-full rounded-xl border border-expense/30 bg-surface px-3 py-2 text-left text-xs font-medium text-expense hover:bg-expense-bg disabled:opacity-50"
              >
                {monthLabel} 지출 한눈에 분석하기 →
              </button>
            </div>
          )}

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap ${
                    message.role === "user"
                      ? "bg-sidebar text-white"
                      : "bg-background text-foreground"
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))}

            {pending && (
              <div className="rounded-xl border border-border bg-background p-3">
                <p className="text-xs font-semibold text-foreground">예정된 변경</p>
                <ul className="mt-2 space-y-1 text-xs text-muted">
                  {pending.actions.map((action, idx) => (
                    <li key={`${pending.id}-${idx}`}>· {summarizeAction(action)}</li>
                  ))}
                </ul>
                <div className="mt-3 flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void handleApplyPending()}
                    disabled={applying}
                  >
                    {applying ? "반영 중..." : "적용"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={handleCancelPending}
                    disabled={applying}
                  >
                    취소
                  </Button>
                </div>
              </div>
            )}

            {loading && (
              <p className="text-xs text-muted">답변 작성 중...</p>
            )}
          </div>

          {error && (
            <p className="px-4 pb-1 text-xs text-expense">{error}</p>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex gap-2 border-t border-border p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                pending
                  ? "적용 또는 취소 후 이어서 대화하세요"
                  : mode === "expense_analysis"
                    ? "지출 질문 또는 기록 요청"
                    : "예: 수입 30만원 추가해줘"
              }
              className="min-w-0 flex-1 rounded-xl border border-border px-3 py-2 text-sm outline-none focus:border-asset"
              disabled={loading || applying || !!pending}
            />
            <Button
              type="submit"
              size="sm"
              disabled={loading || applying || !!pending || !input.trim()}
            >
              전송
            </Button>
          </form>
        </div>
      )}
    </>
  );
}
