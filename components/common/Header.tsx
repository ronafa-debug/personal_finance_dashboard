"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const titles: Record<string, string> = {
  "/": "대시보드",
  "/income": "수입",
  "/expense": "지출",
  "/savings": "저축",
  "/investment": "투자",
  "/assets": "자산",
  "/liabilities": "부채",
  "/transactions": "거래내역",
};

interface HeaderProps {
  onMenuClick?: () => void;
  onAddClick?: () => void;
}

export default function Header({ onMenuClick, onAddClick }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isGuest, signOut, exitGuestMode } = useAuth();
  const title = titles[pathname] ?? "Personal Finance Dashboard";

  const handleSignOut = async () => {
    await signOut();
    router.replace("/login");
    router.refresh();
  };

  const handleExitGuest = () => {
    exitGuestMode();
    router.replace("/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-surface/90 px-4 backdrop-blur-sm lg:h-16 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-muted hover:bg-background lg:hidden"
          aria-label="메뉴 열기"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold text-foreground lg:text-xl">
            {title}
          </h1>
          <p className="hidden truncate text-xs text-muted sm:block">
            {isGuest
              ? "체험 모드 · 예시 데이터 · 이 기기 임시 저장"
              : (user?.email ?? "Personal Finance Dashboard")}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {isGuest ? (
          <>
            <Link
              href="/signup"
              className="rounded-xl border border-asset bg-asset-bg px-3 py-2 text-xs font-medium text-asset hover:bg-asset/10 sm:text-sm"
            >
              가입하고 저장
            </Link>
            <button
              type="button"
              onClick={handleExitGuest}
              className="rounded-xl border border-border px-3 py-2 text-xs font-medium text-muted hover:bg-background sm:text-sm"
            >
              종료
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={handleSignOut}
            className="rounded-xl border border-border px-3 py-2 text-xs font-medium text-muted hover:bg-background sm:text-sm"
          >
            로그아웃
          </button>
        )}
        <button
          type="button"
          onClick={onAddClick}
          className="inline-flex items-center gap-2 rounded-xl bg-sidebar px-3 py-2 text-sm font-medium text-white hover:bg-sidebar-active lg:px-4"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span className="hidden sm:inline">기록 추가</span>
        </button>
      </div>
    </header>
  );
}
