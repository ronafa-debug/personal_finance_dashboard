"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Button from "@/components/common/Button";
import { useAuth } from "@/context/AuthContext";

export default function SignupPage() {
  const { signUp, configured, enterGuestMode } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!configured) {
      setError("Supabase 환경 변수가 설정되지 않았습니다. .env.local을 확인하세요.");
      return;
    }
    setLoading(true);
    setError(null);
    setInfo(null);
    const message = await signUp(email.trim(), password);
    setLoading(false);

    if (message?.includes("이메일 인증")) {
      setInfo(message);
      return;
    }
    if (message) {
      setError(message);
      return;
    }

    router.replace("/");
    router.refresh();
  };

  const handleGuest = () => {
    enterGuestMode();
    router.replace("/");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md card">
        <p className="text-xs font-medium uppercase tracking-widest text-muted">
          Personal Finance
        </p>
        <h1 className="mt-2 text-2xl font-bold text-foreground">회원가입</h1>
        <p className="mt-1 text-sm text-muted">
          이메일과 비밀번호로 새 계정을 만듭니다.
        </p>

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
          {info && (
            <p className="rounded-xl bg-income-bg px-3 py-2 text-sm text-income">
              {info}
            </p>
          )}

          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? "가입 중..." : "회원가입"}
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
          이미 계정이 있나요?{" "}
          <Link href="/login" className="font-medium text-asset hover:underline">
            로그인
          </Link>
        </p>
      </div>
    </div>
  );
}
