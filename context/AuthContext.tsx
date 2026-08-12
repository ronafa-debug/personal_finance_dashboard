"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { readGuestCookieClient, setGuestCookie } from "@/lib/storage";

interface AuthContextValue {
  ready: boolean;
  configured: boolean;
  user: User | null;
  isGuest: boolean;
  enterGuestMode: () => void;
  exitGuestMode: () => void;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const configured = getSupabaseEnv().isConfigured;
  const [ready, setReady] = useState(!configured);
  const [user, setUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(false);

  useEffect(() => {
    setIsGuest(readGuestCookieClient());

    if (!configured) {
      setReady(true);
      return;
    }

    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      if (data.user) {
        setGuestCookie(false);
        setIsGuest(false);
      }
      setReady(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        setGuestCookie(false);
        setIsGuest(false);
      }
      setReady(true);
    });

    return () => subscription.unsubscribe();
  }, [configured]);

  const enterGuestMode = useCallback(() => {
    setGuestCookie(true);
    setIsGuest(true);
  }, []);

  const exitGuestMode = useCallback(() => {
    setGuestCookie(false);
    setIsGuest(false);
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (!error) {
      setGuestCookie(false);
      setIsGuest(false);
    }
    return error?.message ?? null;
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return error.message;
    if (data.session) {
      setGuestCookie(false);
      setIsGuest(false);
      return null;
    }
    return "회원가입이 완료되었습니다. 이메일 인증이 켜져 있다면 메일함을 확인한 뒤 로그인하세요.";
  }, []);

  const signOut = useCallback(async () => {
    if (configured) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    setUser(null);
    setGuestCookie(false);
    setIsGuest(false);
  }, [configured]);

  const value = useMemo(
    () => ({
      ready,
      configured,
      user,
      isGuest,
      enterGuestMode,
      exitGuestMode,
      signIn,
      signUp,
      signOut,
    }),
    [
      ready,
      configured,
      user,
      isGuest,
      enterGuestMode,
      exitGuestMode,
      signIn,
      signUp,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
