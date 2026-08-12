"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useFinance } from "@/context/FinanceContext";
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

const ANALYSIS_PROMPT =
  "이번 달 지출을 카테고리 비중 중심으로 분석하고, 과다 지출이 의심되는 영역과 실천 가능한 절약 팁 3가지를 알려주세요.";

export default function FinanceChatbot() {
  const {
    ready,
    transactions,
    assets,
    liabilities,
    selectedYear,
    selectedMonth,
    isGuest,
  } = useFinance();

  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<ChatMode>("general");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "안녕하세요. 재무 코치입니다. 일반 상담이나 지출 분석을 선택해 질문해 보세요.",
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
  }, [messages, open, loading]);

  const sendMessage = async (content: string, overrideMode?: ChatMode) => {
    const trimmed = content.trim();
    if (!trimmed || loading) return;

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

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error || "요청에 실패했습니다.");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.reply || "응답이 비어 있습니다.",
        },
      ]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "챗봇 요청에 실패했습니다.";
      setError(message);
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content: `오류: ${message}`,
        },
      ]);
    } finally {
      setLoading(false);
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
                Gemini · {monthLabel} 데이터 기준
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
                disabled={loading}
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
                mode === "expense_analysis"
                  ? "지출에 대해 물어보세요"
                  : "재무 관련 질문 입력"
              }
              className="min-w-0 flex-1 rounded-xl border border-border px-3 py-2 text-sm outline-none focus:border-asset"
              disabled={loading}
            />
            <Button type="submit" size="sm" disabled={loading || !input.trim()}>
              전송
            </Button>
          </form>
        </div>
      )}
    </>
  );
}
