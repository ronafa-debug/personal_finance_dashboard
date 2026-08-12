"use client";

import { FormEvent, Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Button from "@/components/common/Button";
import { useAuth } from "@/context/AuthContext";

function LoginForm() {
  const { signIn, configured, enterGuestMode } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!configured) {
      setError("Supabase 환경 변수가 설정되지 않았습니다. .env.local을 확인하세요.");
      return;
    }
    setLoading(true);
    setError(null);
    const message = await signIn(email.trim(), password);
    setLoading(false);
    if (message) {
      setError(message);
      return;
    }
    router.replace(next);
    router.refresh();
  };

  const handleGuest = () => {
    enterGuestMode();
    router.replace("/");
    router.refresh();
  };

  return (
    <div className="w-full max-w-md card">
      <p className="text-xs font-medium uppercase tracking-widest text-muted">
        Personal Finance
      </p>
      <h1 className="mt-2 text-2xl font-bold text-foreground">로그인</h1>
      <p className="mt-1 text-sm text-muted">Supabase Auth로 계정에 접속합니다.</p>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium">이메일</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-border px-3 py-2.5 outline-none focus:border-asset"
            placeholder="you@example.com"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium">비밀번호</span>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-border px-3 py-2.5 outline-none focus:border-asset"
            placeholder="6자 이상"
          />
        </label>

        {error && (
          <p className="rounded-xl bg-expense-bg px-3 py-2 text-sm text-expense">
            {error}
          </p>
        )}

        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading ? "로그인 중..." : "로그인"}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-muted">
        <div className="h-px flex-1 bg-border" />
        또는
        <div className="h-px flex-1 bg-border" />
      </div>

      <Button
        type="button"
        variant="secondary"
        className="w-full"
        size="lg"
        onClick={handleGuest}
      >
        회원가입 없이 체험하기
      </Button>
      <p className="mt-2 text-center text-xs text-muted">
        예시 데이터로 시작하며, 이 기기에만 임시 저장됩니다.
      </p>

      <p className="mt-4 text-center text-sm text-muted">
        계정이 없나요?{" "}
        <Link href="/signup" className="font-medium text-asset hover:underline">
          회원가입
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <Suspense
        fallback={
          <div className="card w-full max-w-md py-10 text-center text-sm text-muted">
            로딩 중...
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </div>
  );
}
