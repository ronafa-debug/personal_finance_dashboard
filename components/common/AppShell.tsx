"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Header from "./Header";
import Sidebar from "./Sidebar";
import BottomNav from "./BottomNav";
import Modal from "./Modal";
import TransactionForm from "@/components/transactions/TransactionForm";
import FinanceChatbot from "@/components/chat/FinanceChatbot";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { FinanceProvider } from "@/context/FinanceContext";

const mobileNavItems = [
  { href: "/", label: "대시보드" },
  { href: "/income", label: "수입" },
  { href: "/expense", label: "지출" },
  { href: "/savings", label: "저축" },
  { href: "/investment", label: "투자" },
  { href: "/assets", label: "자산" },
  { href: "/liabilities", label: "부채" },
  { href: "/transactions", label: "거래내역" },
];

const authRoutes = ["/login", "/signup"];

function SetupBanner() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-2xl card space-y-4">
        <h1 className="text-2xl font-bold">Supabase 연결이 필요합니다</h1>
        <p className="text-sm text-muted">
          `.env.local`에 프로젝트 URL과 anon key를 넣고, SQL Editor에서
          `supabase/schema.sql`을 실행한 뒤 개발 서버를 재시작하세요.
        </p>
        <ol className="list-decimal space-y-2 pl-5 text-sm text-foreground">
          <li>
            <a
              href="https://supabase.com/dashboard"
              target="_blank"
              rel="noreferrer"
              className="text-asset hover:underline"
            >
              Supabase Dashboard
            </a>
            에서 프로젝트 생성
          </li>
          <li>
            Project Settings → API에서{" "}
            <code className="rounded bg-background px-1">Project URL</code>,{" "}
            <code className="rounded bg-background px-1">anon public</code> 복사
          </li>
          <li>
            프로젝트 루트에{" "}
            <code className="rounded bg-background px-1">.env.local</code> 작성
            (`.env.example` 참고)
          </li>
          <li>
            SQL Editor에서{" "}
            <code className="rounded bg-background px-1">supabase/schema.sql</code>{" "}
            실행
          </li>
          <li>
            <code className="rounded bg-background px-1">npm run dev</code> 재시작
            후 /signup 에서 회원가입
          </li>
        </ol>
      </div>
    </div>
  );
}

function AppShellInner({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const pathname = usePathname();
  const { configured, ready, user, isGuest } = useAuth();
  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

  if (!configured) {
    return <SetupBanner />;
  }

  if (isAuthRoute) {
    return <>{children}</>;
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted">
        인증 확인 중...
      </div>
    );
  }

  if (!user && !isGuest) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted">
        로그인 페이지로 이동 중...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="메뉴 닫기"
            onClick={() => setMenuOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-[min(100%,16rem)] flex-col bg-sidebar p-4 text-sidebar-text shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">메뉴</h2>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg p-1.5 hover:bg-white/10"
                aria-label="닫기"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <nav className="space-y-1 overflow-y-auto">
              {mobileNavItems.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={`block rounded-xl px-3 py-2.5 text-sm font-medium ${
                      active ? "bg-sidebar-active text-white" : "hover:bg-white/5"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      <div className="lg:pl-60">
        <Header
          onMenuClick={() => setMenuOpen(true)}
          onAddClick={() => setAddOpen(true)}
        />
        <main className="mx-auto w-full max-w-7xl px-4 py-6 pb-28 sm:px-6 lg:px-8 lg:pb-8">
          {children}
        </main>
      </div>

      <BottomNav onAddClick={() => setAddOpen(true)} />
      <FinanceChatbot />

      <Modal
        open={addOpen}
        title="기록 추가"
        onClose={() => setAddOpen(false)}
      >
        <TransactionForm onSuccess={() => setAddOpen(false)} />
      </Modal>
    </div>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <FinanceProvider>
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center text-sm text-muted">
              로딩 중...
            </div>
          }
        >
          <AppShellInner>{children}</AppShellInner>
        </Suspense>
      </FinanceProvider>
    </AuthProvider>
  );
}
